import {editHistory} from './history.js'
import {pixelGrid} from '../pixel-grid.js'
import {scenePreview} from './context.js'
import {mergeDraft} from './merge.js'
import {parseCast} from '../cast-notes.js'
import {validateDialogue} from '../dialogue-format.js'

const $=id=>document.getElementById(id)
function el(tag,text){
 const node=document.createElement(tag)
 if(text!=null)node.textContent=text
 return node
}
function status(text,error=false){
 $('status').textContent=text
 $('status').classList.toggle('error',error)
}
async function request(options){
 const response=await fetch('/api/dialogue',options)
 if(!response.ok)throw Error(await response.text())
 return {data:validateDialogue(await response.json()),tag:response.headers.get('etag')}
}
async function start(){
 const initial=await request()
 const [{script,chapters},{venicePerson},{person}]=await Promise.all([
  import('./script.js'),import('../venice-people.js'),import('../town-people.js')
 ])
 const notes={}
 for(const [key,name] of Object.entries(chapters)){
  $('chapter').add(new Option(name,key))
  if(key==='asides')continue
  const md=await (await fetch('/'+key.toUpperCase()+'_CAST.md')).text()
  notes[key]=Object.fromEntries(parseCast(md,key))
 }
 const edits=editHistory()
 let draft=structuredClone(initial.data)
 let savedBook=initial.data,tag=initial.tag,saving=false,page,index
 let pages=script(draft),visible=[]
 const context=scenePreview($('context'),$('capture'))
 // Shared scenes refer to the same tuple. Count an edit only once.
 const originals=new Map()
 function baseline(saved){
  const anchors=pages.flatMap(p=>p.lines.filter(l=>!l.offset))
  const values=script(saved).flatMap(p=>p.lines.filter(l=>!l.offset))
  anchors.forEach(({obj,key},i)=>{
   if(!originals.has(obj))originals.set(obj,{})
   const l=values[i]
   originals.get(obj)[key]=l.obj[l.key]
  })
 }
 baseline(initial.data)
 const different=(obj,key)=>JSON.stringify(obj[key])!==JSON.stringify(originals.get(obj)[key])
 const changed=l=>different(l.obj,l.key)
 const count=()=>[...originals].reduce((n,[obj,old])=>n+Object.keys(old).filter(k=>different(obj,k)).length,0)
 const buttons=new Map()
 function update(){
  const n=count()
  $('save').disabled=!n||saving
  $('undo').disabled=!edits.canUndo
  $('redo').disabled=!edits.canRedo
  status(saving?'Saving…':n?n+' unsaved '+(n===1?'edit':'edits'):'All changes saved')
  for(const [p,b] of buttons)b.classList.toggle('dirty',p.lines.some(changed))
 }
 function draw(line){
  const c=el('canvas')
  c.width=c.height=32
  const ctx=pixelGrid(c)
  if(page.chapter==='venice')venicePerson(ctx,line.id==='king'?'mate':line.id,.4)
  else if(['hero','Various','Wordsmith'].includes(line.id))venicePerson(ctx,'hero',0)
  else person(ctx,line.id,.4,false,page.section==='Reception')
  return c
 }
 function list(){
  const term=$('query').value.toLowerCase().trim()
  const chapter=$('chapter').value
  buttons.clear()
  $('list').replaceChildren()
  let group
  for(const p of pages){
   if(chapter&&chapter!==p.chapter)continue
   const title=p.title+' '+p.section
   const match=p.lines.findIndex(l=>(!$('changed').checked||changed(l))&&[title,l.speaker,l.text,l.cue].join(' ').toLowerCase().includes(term))
   if(match<0)continue
   if(group!==p.chapter){
    group=p.chapter
    $('list').append(el('small',chapters[group]))
   }
   const b=el('button')
   b.append(el('b',p.title),el('span',term?p.lines[match].text:p.section+' · '+p.lines.filter(l=>!l.deleted).length+(p.lines.filter(l=>!l.deleted).length===1?' line':' lines')))
   b.setAttribute('aria-current',p===page)
   b.classList.toggle('dirty',p.lines.some(changed))
   b.onclick=()=>openPage(p,match)
   buttons.set(p,b)
   $('list').append(b)
  }
  $('count').textContent=buttons.size+' entries'
  if(!buttons.size)$('list').append(el('p','No matches'))
 }
 function preview(){
  const l=page.lines[index]
  context.show(page.key+'/'+index,l,tag===initial.tag&&count()===0)
  $('face').replaceChildren(draw(l))
  $('actor').textContent=l.speaker
  $('preview').textContent=l.text
  const pos=visible.indexOf(index)
  $('position').textContent=(pos+1)+' / '+visible.length
  $('prev').disabled=!pos
  $('next').disabled=pos===visible.length-1
  const fields=$('notes')
  fields.replaceChildren()
  const beat=!l.offset&&l.base===l.id?page.brief?.beats[l.slot]:null
  const id=l.id==='king'?'mate':l.id
  const profile=notes[page.chapter]?.[id]??notes.village[id]??notes.junction[id]
  const shared=pages.filter(p=>p!==page&&p.lines.some(other=>other.obj===l.obj&&other.key===l.key)).map(p=>p.title).join(', ')
  const variants=new Set(page.lines.filter(other=>other.obj===l.obj&&other.key===l.key&&other.cue!==l.cue).map(other=>other.cue))
  if(variants.size)fields.append(el('small','Shared with'),el('p',[...variants].join(', ')))
  if(shared)fields.append(el('small','Also used in'),el('p',shared))
  for(const [label,text] of [['Before the scene',page.brief?.before],['Knows',beat?.knows],['Feeling',beat?.feels],['Wants',beat?.wants??profile?.wants],['Voice',profile?.voice],['Background',profile?.background],['Blind spot',profile?.blindSpot]]){
   if(text)fields.append(el('small',label),el('p',text))
  }
 }
 function select(i,scroll=true){
  index=i
  Array.from($('rows').children).forEach((a,j)=>a.classList.toggle('active',i===j))
  if(scroll)$('rows').children[i].scrollIntoView({block:'nearest'})
  history.replaceState(null,'','#'+page.key+'/'+i)
  preview()
 }
 function replay(direction){
  const change=edits[direction]()
  if(!change)return
  rebuild(change.index,false,change.page)
 }
 $('undo').onclick=()=>replay('undo')
 $('redo').onclick=()=>replay('redo')
 function rebuild(i,focus=false,key=page.key){
  pages=script(draft)
  const next=pages.find(p=>p.key===key)
  i=Math.min(i,next.lines.length-1)
  list()
  openPage(next,i)
  if(focus)$('rows').children[index].querySelector('textarea').focus()
  update()
 }
 function navigate(delta){
  const branch=$('branch')
  const step=branch.selectedIndex+delta
  if(!branch.hidden&&step>=0&&step<branch.length){
   branch.selectedIndex=step
   branch.onchange()
   return
  }
  const entries=[...buttons.keys()]
  const target=entries[entries.indexOf(page)+delta]
  if(target){
   buttons.get(target).click()
   if(delta<0&&!branch.hidden){branch.selectedIndex=branch.length-1;branch.onchange()}
  }
  buttons.get(page)?.scrollIntoView({block:'nearest'})
 }
 $('back').onclick=()=>navigate(-1)
 $('forward').onclick=()=>navigate(1)
 $('branch').onchange=()=>openPage(page,Number($('branch').value))
 function openPage(p,i=0){
  page=p
  for(const [entry,b] of buttons)b.setAttribute('aria-current',entry===p)
  $('title').textContent=p.title
  $('path').textContent=chapters[p.chapter]+' / '+p.section
  const cue=p.lines[i].cue,branches=new Map()
  visible=[]
  p.lines.forEach((l,j)=>{
   if(!branches.has(l.cue))branches.set(l.cue,j)
   if(l.cue===cue&&!l.deleted)visible.push(j)
  })
  $('branch').replaceChildren(...Array.from(branches,([name,start])=>new Option(name||p.title,start)))
  $('branch').value=branches.get(cue)
  $('branch').hidden=branches.size===1
  if(!visible.length)visible.push(i)
  if(!visible.includes(i))i=visible.find(j=>j>i)??visible.at(-1)
  const cast=new Map(visible.map(j=>p.lines[j]).map(l=>[l.id,l.speaker]))
  $('speakers').replaceChildren()
  if(p.speakers.length)for(const [id,name] of cast){
   const b=el('button',name)
   b.title='Jump to next turn by '+name
   b.onclick=()=>{
    const choices=visible.filter(j=>p.lines[j].id===id)
    select(choices.find(j=>j>index)??choices[0])
   }
   $('speakers').append(b)
  }
  function voices(label,id,l){
   const picker=el('select')
   picker.setAttribute('aria-label',label)
   const roster=new Map(p.speakers.map(s=>[s.id,s.name]))
   if(l.base==='Various')roster.set(l.base,'Current character')
   if(label==='Add speaker')roster.delete('Various')
   for(const key of new Set([...cast.keys(),...roster.keys()]))if(roster.has(key))picker.add(new Option(roster.get(key),key))
   picker.value=id
   return picker
  }
  $('rows').replaceChildren()
  p.lines.forEach((l,j)=>{
   const article=el('article')
   $('rows').append(article)
   if(l.cue!==cue){article.hidden=true;return}
   function change(action,next=j,focus=false){
    edits.edit(l,p.key,j,action,next)
    rebuild(next,focus)
   }
   if(l.deleted){
    const restore=el('button','Restore removed turn · '+l.speaker)
    restore.title=l.text
    restore.onclick=()=>change(()=>l.restore(),j,true)
    article.className='removed'
    article.append(restore)
    return
   }
   const by=el('div'),input=el('textarea'),undo=el('button','Revert')
   by.className='by'
   const voice=l.editable?voices('Speaker',l.id,l):el('strong',l.speaker)
   voice.onchange=()=>change(()=>l.revoice(voice.value))
   by.append(draw(l),voice,el('span',l.detail),el('span',String(visible.indexOf(j)+1).padStart(2,'0')),undo)
   input.value=l.text
   input.setAttribute('aria-label',l.speaker+' '+l.cue+' line '+(j+1))
   input.rows=1
   input.maxLength=500
   input.onfocus=()=>select(j,false)
   function refresh(){
    undo.hidden=!changed(l)
    article.classList.toggle('dirty',changed(l))
   }
   input.onblur=edits.boundary
   input.oninput=()=>{
    edits.edit(l,p.key,j,()=>{l.text=input.value},j,input)
    refresh();update();preview()
   }
   undo.title='Restore this story beat and its replies'
   undo.onclick=()=>change(()=>{l.obj[l.key]=originals.get(l.obj)[l.key]},j-l.offset)
   by.onclick=e=>{if(!e.target.closest('button,select'))input.focus()}
   refresh()
   article.append(by,input)
   if(!l.editable)return
   const actions=el('div'),add=el('button','+ Add turn')
   actions.className='actions'
   const picker=voices('Add speaker',[...cast.keys()].find(id=>id!==l.id&&id!=='Various')??'hero',l)
   add.onclick=()=>change(()=>l.insert(picker.value),j+1,true)
   actions.append(add,picker)
   if(visible.length>1){
    const remove=el('button','Remove')
    remove.onclick=()=>change(()=>l.remove(),l.offset?j-1:j)
    actions.append(remove)
   }
   article.append(actions)
  })
  $('rows').scrollTop=0
  select(i)
 }
 async function save(){
  if(saving||!count())return
  saving=true
  edits.boundary()
  update()
  try{
   const snapshot=structuredClone(validateDialogue(draft))
   const put=(data,revision)=>fetch('/api/dialogue',{method:'PUT',headers:{'Content-Type':'application/json','If-Match':revision},body:JSON.stringify(data)})
   let result=await put(snapshot,tag)
   const conflict=result.status===412
   if(conflict){
    const latest=await request()
    const merged=validateDialogue(mergeDraft(savedBook,snapshot,latest.data))
    result=await put(merged,latest.tag)
   }
   if(!result.ok)throw Error(await result.text())
   const response={data:validateDialogue(await result.json()),tag:result.headers.get('etag')}
   if(conflict){
    // Rebase edits typed while the PUT was in flight. Drop any undo records
    // referring to the previous document rather than undoing someone else's work.
    draft=structuredClone(mergeDraft(snapshot,draft,response.data))
    edits.clear()
    originals.clear()
    pages=script(draft)
    page=pages.find(p=>p.key===page.key)
    index=Math.min(index,page.lines.length-1)
   }
   savedBook=response.data
   tag=response.tag
   baseline(response.data)
   saving=false
   update()
   list()
   openPage(page,index)
  }catch(error){
   saving=false
   update()
   status(error.message,true)
  }
 }
 $('save').onclick=save
 $('prev').onclick=()=>select(visible[visible.indexOf(index)-1])
 $('next').onclick=()=>select(visible[visible.indexOf(index)+1])
 $('query').oninput=$('chapter').onchange=$('changed').onchange=list
 $('query').onkeydown=e=>{if(e.key==='Enter')buttons.values().next().value?.click()}
 window.addEventListener('keydown',e=>{
  if(!(e.metaKey||e.ctrlKey)||e.isComposing)return
  const key=e.key.toLowerCase()
  if(key==='s'){e.preventDefault();save()}
  if(key==='z'&&e.target!==$('query')){
   e.preventDefault()
   replay(e.shiftKey?'redo':'undo')
  }
 })
 window.addEventListener('beforeunload',e=>{if(count()){e.preventDefault();e.returnValue=true}})
 const hash=decodeURI(location.hash.slice(1)).split('/'),i=Number(hash.pop())
 const p=pages.find(p=>p.key===hash.join('/'))??pages.find(p=>p.key==='venice/scenes/arrival')
 openPage(p,p.lines[i]?i:0)
 list()
 buttons.get(page).scrollIntoView({block:'center'})
 update()
}
start().catch(e=>status(e.message,true))
