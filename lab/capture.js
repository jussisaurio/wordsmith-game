import {point,timeline} from './trace.js'

const gameKeys=new Set(['arrowleft','arrowup','arrowright','arrowdown','w','a','s','d','x','c','escape','enter',' '])
const buttons=new Set(['goal','words','advance','cut','next','skip','accept','undo','swing','music','effects','reset'])
function view(doc){
 const byId=id=>doc.getElementById(id)
 const modal=doc.querySelector('dialog[open]')?.id
 if(modal==='passwordPanel')return
 const film=modal==='wedding',chat=modal==='conversation'
 const canvas=byId(film?'film':'world')
 const read=id=>byId(id)?.textContent?.trim()??''
 const pack=Array.from(byId('rack').children,b=>(b.getAttribute('aria-pressed')==='true'?'* ':'')+(b.getAttribute('aria-label')||b.textContent))
 const scene=film?byId('wedding').getAttribute('aria-label'):canvas.getAttribute('aria-label')
 const speaker=film?read('cast'):chat?read('speaker'):''
 const line=film?read('vows'):chat?read('line'):modal==='reminder'?[read('promise'),...Array.from(byId('leads').children,li=>li.textContent)].join('\n'):modal==='journal'?read('found'):''
 const status=modal?modal:read('speech')
 return {canvas,film,fields:{scene:scene||'Wordsmith',speaker,line,pack,status,device:doc.documentElement.clientWidth+' × '+doc.documentElement.clientHeight}}
}
function target(doc,x,y){
 const el=doc.elementFromPoint(x,y)
 if(!el)return
 if(el.id==='world'||el.id==='film'){
  const pos=point(el.getBoundingClientRect(),x,y)
  if(pos)return {name:el.id==='world'?'Map':'Film',pos}
 }
 const button=el.closest('button')
 if(button?.closest('#rack,#choices'))return {name:button.getAttribute('aria-label')||button.textContent}
 if(button&&buttons.has(button.id))return {name:button.getAttribute('aria-label')||button.textContent}
 if(el.closest('#conversation'))return {name:'Dialogue'}
}
export function record(doc,start,changed,full){
 const log=timeline(start),begin=performance.now()
 let before='',last=0,pointer,ending,done=false
 const cleanup=new AbortController()
 const on=(name,fn)=>doc.addEventListener(name,fn,{capture:true,signal:cleanup.signal})
 function save(kind,action,points=[]){
  if(done)return
  const screen=view(doc)
  if(!screen)return
  const {fields,canvas,film}=screen
  const now=Math.round(performance.now()-begin)
  const key=JSON.stringify(fields)
  if(!kind){
   if(key!==before){kind='change';action=fields.scene}
   else if(film&&now-last>=800){kind='film';action='Film'}
   else if(ending&&now>=ending){kind='change';action='After input';ending=null}
   else return
  }
  if(kind==='input')ending=now+1200
  before=key
  last=now
  if(!log.append({ms:now,kind,action,points,...fields},canvas.toDataURL('image/png'))){
   stop();full();return
  }
  changed(log.data.frames.at(-1),log.data.frames.length)
 }
 on('pointerdown',e=>{
  if(!e.isPrimary||doc.querySelector('#passwordPanel[open]'))return
  const hit=target(doc,e.clientX,e.clientY)
  pointer=hit?{id:e.pointerId,hit,time:e.timeStamp,x:e.clientX,y:e.clientY}:null
  if(hit)save('input',(e.button===2?'Right click ':'Press ')+hit.name,hit.pos?[hit.pos]:[])
 })
 on('pointerup',e=>{
  if(pointer?.id!==e.pointerId)return
  const {hit,x,y,time}=pointer
  pointer=null
  const end=target(doc,e.clientX,e.clientY)
  const ms=Math.round(e.timeStamp-time)
  if(Math.hypot(e.clientX-x,e.clientY-y)>=8)
   save('input','Drag '+hit.name+' → '+(end?.name??'outside'),[hit.pos,end?.pos].filter(Boolean))
  else if(ms>=300)save('input','Hold '+hit.name+' · '+ms+' ms',hit.pos?[hit.pos]:[])
 })
 on('pointercancel',()=>{pointer=null})
 on('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.closest?.('input,textarea,[contenteditable]')||!gameKeys.has(e.key.toLowerCase()))return
  save('input','Key '+(e.key===' '?'Space':e.key))
 })
 const timer=setInterval(()=>save(),140)
 function stop(){done=true;clearInterval(timer);cleanup.abort()}
 save('start','Start')
 return {data:log.data,mark:()=>save('mark','Bookmark'),stop(capture=true){if(capture)save('stop','End');stop()}}
}
