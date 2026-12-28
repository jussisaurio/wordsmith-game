import {parseSync} from 'vite'
import {test} from 'node:test'
import {spawnSync} from 'node:child_process'
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {audit,format,inspect} from './interaction-audit.js'

const inspectCore=source=>inspect('example.js',source)

test('word comparisons, lookup keys and allowlists are reported at their own lines',()=>{
 const bad=inspectCore(`function cook(s,word){
   if(word === 'RICE') return true
   if(["FRIED RICE",
       'BREAD'].includes(word)) return true
   return s.contents.RICE
 }`)
 assert.deepEqual(bad.map(x=>[x.code,x.line]),[['word',2],['word',3],['word',4],['word',5]])
 assert.match(format(bad[0]),/^example.js:2 error \[word\]/)
})

test('state changes go through the world. Read-only projections are fine',()=>{
 const bad=inspectCore(`delete s.objects[room][n]
 state.bag.push(item)
 s.contents[held[0]].amount++
 s.heat = true
 s['cargo'] ??= item
 Object.assign(s.objects,locations)`)
 assert.deepEqual(bad.map(x=>x.code),Array(6).fill('mutation'))
 assert.deepEqual(inspectCore(`// if(word === 'ROCK') s.bag.push(w)
 /* s.cargo = item */
 const msg="Don't use 'TEST' in a recipe."
 if(s.bin.amount===0 && s.objects[room][n]!==word) s.world.move(item,slot)
 const free=s.cargo??null`),[])
})

test('data files can define words and cannot disguise interaction logic as data',()=>{
 for(const file of ['town-rules.js','venice-rules.js']){
  const rules=source=>inspect(file,source)
  assert.deepEqual(rules("export const mill={output:'FLOUR',requires:['GRAIN']}"),[])
  for(const rule of ['ok:s=>true','ok:function(){return true}','ok(){return true}','ok:hot?1:0']){
   assert.ok(rules('export const spec={'+rule+'}').some(x=>x.code==='rule-code'))
  }
 }
})

test('Venice room and site comparisons trigger review',()=>{
 const issues=inspectCore("if(room==='baths'&&id==='postmistress')return false")
 assert.deepEqual(issues.map(x=>x.code),['fixture','fixture'])
})

test('large dispatchers and named room or site comparisons trigger review',()=>{
 const issues=inspectCore(`function apply(id,room){
 if(id==='oven')return hot
 if('bakery'===room)return false
 ${'if (a) return b\n'.repeat(6)}
 }`)
 assert.deepEqual(issues.map(x=>x.code),['dispatch','fixture','fixture'])
 assert.ok(issues.every(x=>x.level==='review'))
})

test('CLI fails on a newly introduced item exception but accepts capability checks',t=>{
 const dir=mkdtempSync(join(tmpdir(),'town-audit-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const file=join(dir,'town-example.js')
 const run=source=>{
  writeFileSync(file,source)
  return spawnSync(process.execPath,[fileURLToPath(new URL('./interaction-audit.js',import.meta.url)),file],{encoding:'utf8'})
 }
 const bad=run("if (word === 'BARREL') s.bag.push(word)")
 assert.equal(bad.status,1)
 assert.match(bad.stdout,/town-example\.js:1 error \[word\]/)
 assert.match(bad.stdout,/town-example\.js:1 error \[mutation\]/)
 assert.equal(run("if (has(word,'cart')) s.world.apply(edits)").status,0)
})

test('gameplay follows the interaction boundaries',()=>{
 const errors=audit().filter(issue=>issue.level==='error')
 assert.equal(errors.length,0,errors.map(format).join('\n'))
})

test('the entire gameplay dependency graph stays headless and acyclic',()=>{
 const browser=new Set(['document','window','requestAnimationFrame','HTMLElement','OffscreenCanvas','AudioContext'])
 const checked=new Set()
 function visit(file,parents=[]){
  const path=[...parents,file]
  const trace=path.map(f=>f.pathname.split('/').at(-1)).join(' → ')
  assert.ok(!parents.some(f=>f.href===file.href),trace)
  if(checked.has(file.href))return
  checked.add(file.href)
  assert.doesNotMatch(file.pathname,/\/(?:town|town-view|town-gestures|chapter-ui|[^/]+-art)\.js$/,trace)
  // Generated dictionary data is several megabytes of literal strings.
  if(file.pathname.endsWith('/lexicon/wordnet.js'))return
  const {program,module}=parseSync(file.pathname,readFileSync(file,'utf8'))
  function inspectNode(node){
   if(!node||typeof node!=='object')return
   if(node.type==='Identifier'&&browser.has(node.name))assert.fail(trace+' references '+node.name)
   for(const child of Object.values(node))inspectNode(child)
  }
  inspectNode(program)
  const exports=module.staticExports.flatMap(e=>e.entries)
  for(const entry of [...module.staticImports,...exports]){
   const dependency=entry.moduleRequest?.value
   if(dependency?.startsWith('.'))visit(new URL(dependency,file),path)
  }
 }
 for(const root of ['town-interactions','town-goals','password','chapter-session','chapter-craft','venice-engine'])visit(new URL('../'+root+'.js',import.meta.url))
})

test('browser code dispatches commands without directly mutating the simulation',()=>{
 const read=name=>readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8')
 for(const name of ['town','town-view','town-gestures','chapter-ui','inventory-view']){
  assert.doesNotMatch(read(name),/\bs\.\w+\s*=(?!=)|\.world\.apply\(|from ['"].*(town-rules|town-world|town-process|venice-rules)\.js/,name)
 }
})
