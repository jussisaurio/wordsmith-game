import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {Readable} from 'node:stream'
import {editor,readBook,saveBook} from './dialogue-editor.js'
import {book} from '../dialogue.js'
import {validateDialogue} from '../dialogue-format.js'
import {script} from '../editor/script.js'

test('all editable lines are reachable and reuse the same underlying fields',()=>{
 const draft=structuredClone(book)
 const pages=script(draft)
 const lines=pages.flatMap(p=>p.lines)
 for(const line of lines)line.text='Test '+line.text.replace(/[^{}]+(?=\{ingredients\})/,'')
 validateDialogue(draft)
 function visit(x){
  if(typeof x==='string')return assert.match(x,/^Test /)
  if(Array.isArray(x)&&Array.isArray(x[0]))return x.forEach(row=>visit(row[1]))
  Object.values(x).forEach(visit)
 }
 visit(draft)
 const shared=pages.find(p=>p.key==='venice/scenes/early').lines[0]
 shared.text='Shared wording'
 assert.equal(pages.find(p=>p.key==='venice/scenes/honour').lines[0].text,shared.text)
})

test('dialogue validation guards both file boundaries, atomic saves and stale editors',t=>{
 const dir=mkdtempSync(tmpdir()+'/wordsmith-dialogue-'),file=dir+'/test.json'
 t.after(()=>rmSync(dir,{recursive:true}))
 writeFileSync(file,JSON.stringify(book))
 const {tag,data}=readBook(file)
 for(const mutate of [
  b=>delete b.village.opening,
  b=>b.venice.replies.ida.first.push('Extra'),
  b=>b.venice.scenes.arrival[0][0]='hero',
  b=>b.junction.conductor.line=false,
  b=>b.village.kitchen.missing='No token',
  b=>b.village.kitchen.missing='{ingredients}{ingredients}',
  b=>b.village.replies.baker=null,
  b=>b.asides.items.extra='extra',
  b=>b.asides.modifiers.QUICK='No noun',
  b=>b.asides.modifiers.HIGH='{item}{item}',
  b=>b.village.opening[0]=' ',
  b=>b.village.opening[0]='a\nb'
 ]){
  const bad=structuredClone(data)
  mutate(bad)
  assert.throws(()=>saveBook(file,tag,bad),/dialogue\./)
  assert.equal(readBook(file).tag,tag)
  writeFileSync(dir+'/bad.json',JSON.stringify(bad))
  assert.throws(()=>readBook(dir+'/bad.json'),/dialogue\./)
 }
 data.venice.scenes.arrival[0][1]='One short!'
 const result=saveBook(file,tag,data)
 assert.deepEqual(readBook(file),result)
 assert.equal(result.data.venice.scenes.arrival[0][1],'One short!')
 assert.throws(()=>saveBook(file,tag,book),{status:412})
 assert.deepEqual(readBook(file),result)
})


test('editor HTTP handler rejects foreign writes, returns a fresh revision and validates reads',async t=>{
 const dir=mkdtempSync(tmpdir()+'/wordsmith-dialogue-'),file=dir+'/test.json'
 t.after(()=>rmSync(dir,{recursive:true}))
 writeFileSync(file,JSON.stringify(book))
 const app=editor(file)
 const host='127.0.0.1:4196'
 function request(method,data,tag,origin='http://'+host){
  const body=data?Buffer.from(JSON.stringify(data)):null
  const req=Object.assign(Readable.from(body?[body]:[]),{method,url:'/api/dialogue',headers:{host,origin,'content-type':'application/json','if-match':tag}})
  return new Promise(resolve=>app.emit('request',req,{
   setHeader(key,v){if(key==='ETag')this.tag=v},
   writeHead(code){this.code=code},
   end(text){resolve({code:this.code,text,tag:this.tag})}
  }))
 }
 const {tag,text}=await request('GET')
 const draft=JSON.parse(text)
 draft.venice.scenes.loadPie[0][1]='My pie!'
 assert.equal((await request('PUT',draft,tag,'https://example.com')).code,403)
 assert.equal((await request('PUT',{},tag)).code,400)
 const written=await request('PUT',draft,tag)
 assert.equal(written.code,200)
 assert.notEqual(written.tag,tag)
 assert.deepEqual(await request('GET'),written)
 assert.equal((await request('PUT',book,tag)).code,412)
 writeFileSync(file,'{}')
 assert.equal((await request('GET')).code,400)
})

test('turns survive save, reopen, shared routes, speaker changes and removal',t=>{
 const dir=mkdtempSync(tmpdir()+'/wordsmith-dialogue-'),file=dir+'/test.json'
 t.after(()=>rmSync(dir,{recursive:true}))
 writeFileSync(file,JSON.stringify(book))
 const {data,tag}=readBook(file)
 const page=(b,name)=>script(b).find(p=>p.key===name)
 const entry=page(data,'venice/scenes/early').lines[0]
 entry.revoice('groom')
 entry.insert('hero','Wait!')
 saveBook(file,tag,data)
 const copy=readBook(file).data
 const [first,second]=page(copy,'venice/scenes/honour').lines
 assert.equal(first.id,'groom')
 assert.equal(second.id,'hero')
 assert.equal(second.text,'Wait!')
 second.remove()
 first.revoice(first.base)
 assert.deepEqual(copy,book)
 const trade=page(data,'junction/trades/ned')
 assert.equal(new Set(trade.lines.map(l=>l.cue)).size,1)
 trade.lines[0].insert('hero','Hello.')
 validateDialogue(data)
 assert.equal(page(data,'junction/trades/ned').lines[1].text,'Hello.')
})

test('rich dialogue rejects malformed replies, cross-chapter voices and nested turns',()=>{
 for(const after of [[],[['mike','Hi']],[[null,'Hi']],[['hero','']],[[ 'hero',{text:'Nested'}]],['Hi'],[['hero','Hi','extra']]]){
  const copy=structuredClone(book)
  copy.venice.scenes.arrival[0][1]={text:'Here',after}
  assert.throws(()=>validateDialogue(copy),/dialogue.venice/)
 }
})

test('first meeting uses the same editable lines as conditional fragments',()=>{
 const data=structuredClone(book)
 const page=()=>script(data).find(p=>p.key==='junction/passengers/ned')
 const meeting=page().lines.filter(l=>l.cue==='First meeting')
 const ned=data.junction.passengers.ned
 assert.deepEqual(meeting.map(l=>l.text),[ned.greeting,...ned.first,...ned.wearing.request])
 meeting[0].insert('hero','Hello.')
 assert.equal(page().lines.filter(l=>l.text==='Hello.').length,2)
 validateDialogue(data)
})

test('removing an original turn survives a round trip and preserves scene anchors',async()=>{
 const {playScene,sourcePage}=await import('../venice-lines.js')
 const draft=structuredClone(book)
 const page=b=>script(b).find(p=>p.key==='venice/scenes/arrival')
 const row=page(draft).lines[2]
 row.remove()
 const reopened=validateDialogue(JSON.parse(JSON.stringify(draft)))
 const played=playScene(reopened.venice.scenes.arrival)
 assert.equal(sourcePage(played,2),3)
 page(reopened).lines[2].restore()
 assert.deepEqual(reopened,book)
})
test('concurrent dialogue edits only merge disjoint changes',async()=>{
 const {mergeDraft}=await import('../editor/merge.js')
 const base={one:'A',two:'B'},live={one:'A',two:'Y',three:'C'}
 assert.deepEqual(mergeDraft(base,{...base,one:'Z'},live),{...live,one:'Z'})
 assert.throws(()=>mergeDraft(base,{...base,two:'Z'},live),/Conflicting/)
})
