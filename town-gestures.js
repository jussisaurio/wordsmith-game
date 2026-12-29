import {dragPager} from './rack-scroll.js'
// One pointer owns a gesture. A tap remains a native click until the pointer
// crosses the drag threshold or a deliberate long press completes.
export function worldGestures(session){
 return {
  pickup:n=>session.pickup(n),holdable:n=>session.fixedPart?.(n),
  aim:(...args)=>session.target(...args),carry:(a,b)=>session.carry(a,b),
  collectInto:(n,key)=>session.collectInto(n,key),
  combine:(a,b)=>session.combine(a,b),separate:key=>session.separate(key),
  stopWalk:()=>session.pause()
 }
}

export function gestures(bindings){
 // Keep one listener set and one drag sprite when the chapter changes.
 let drag=null,swallow=false,over=null
 const enabled=()=>bindings.enabled?.()??true
 cancel.rebind=next=>{
  cancel()
  bindings=next
 }
 if(!document.addEventListener)return cancel
 const pack=document.querySelector('.inventory'),pager=dragPager()
 function dropTarget(hit,fromRack){
  return hit?.closest('#rack button')||(!fromRack&&pack.contains(hit)?pack:null)
 }
 const ghost=document.createElement('div')
 ghost.id='carried';ghost.hidden=true;document.body.append(ghost)
 const holdMs=490
 function stopHold(){
  clearTimeout(drag.timer)
  drag.b?.classList.remove('holding')
 }
 function current({n,sceneId,word}){
  const item=bindings.pickup(n)??bindings.holdable?.(n)
  return item?.id===sceneId&&item.word===word
 }
 function clear(){
  if(!drag)return
  stopHold()
  pager.stop()
  if(drag.moved)bindings.preview(null,-1)
  over?.classList.remove('over');over=null
  ghost.hidden=true
  drag=null
 }
 document.addEventListener('pointerdown',e=>{
  if(!enabled()||!e.isPrimary||drag)return
  swallow=false
  if(e.button!==0)return
  const {canvas,rackAt,cell,pickup,aim,separate}=bindings
  const b=e.target.closest('#rack button')||(e.target===canvas&&rackAt?.(e))
  if(!b&&e.target!==canvas)return
  const n=b?null:cell(e),source=b||pickup(n),item=source??bindings.holdable?.(n)
  if(!item)return
  const {word}=item,sceneId=b?null:item.id
  drag={fixed:!source,id:e.pointerId,x:e.clientX,y:e.clientY,word,n,b,sceneId,handle:e.target===canvas?canvas:b}
  if(b){
   b.style.setProperty?.('--hold',holdMs+'ms')
   b.classList.add('holding')
  }
  drag.timer=setTimeout(()=>{
    if(!enabled())return cancel()
    const held=drag
    swallow=true;clear()
    if(b)separate(b.key??word)
    else if(current(held))aim(n,'hold')
  },holdMs)
 })
 document.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!enabled())return cancel()
  const {canvas,stopWalk,preview,cell}=bindings
  if(!drag.moved){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return
   if(drag.fixed)return cancel()
   stopHold();stopWalk()
   drag.moved=true
   ghost.textContent=drag.word
   ghost.hidden=false
   drag.handle.setPointerCapture(e.pointerId)
  }
  ghost.style.left=Math.max(55,Math.min(innerWidth-55,e.clientX))+'px'
  ghost.style.top=e.clientY-(e.pointerType==='mouse'?16:48)+'px'
  const hit=document.elementFromPoint(e.clientX,e.clientY)
  over?.classList.remove('over')
  over=pager.over(hit)?null:dropTarget(hit,drag.b)
  over?.classList.add('over')
  preview(drag.word,hit===canvas?cell(e):-1,drag.b?.key??drag.sceneId)
 })
 document.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!enabled())return cancel()
  const {canvas,cell,collectInto,aim,carry,combine}=bindings
  const held=drag
  const {word,n,b,moved}=held
  clear()
  if(!moved)return
  swallow=true
  const hit=document.elementFromPoint(e.clientX,e.clientY)
  if(hit?.closest?.('#rackPager button'))return
  const other=dropTarget(hit,b)
  const to=other?.key??other?.word
  const target=hit===canvas?cell(e):null
  if(!b){
   if(!current(held))return
   if(to!=null)collectInto(n,to)
   else if(other===pack)aim(n,'take')
   else if(target!=null&&target!==n)carry(n,target)
   return
  }
  const from=b.key??word
  if(to!=null&&to!==from)combine(from,to)
  else if(target!=null)aim(target,'',from)
 })
 document.addEventListener('click',e=>{
  if(enabled()&&swallow&&e.detail){swallow=false;e.stopPropagation();e.preventDefault()}
 },true)
 document.addEventListener('contextmenu',e=>{
  if(enabled()&&(e.pointerType==='touch'||swallow)&&(e.target===bindings.canvas||e.target.closest('#rack'))){
   e.preventDefault();e.stopPropagation()
  }
 },true)
 function cancel(){
  // Escape can interrupt a press before the browser dispatches its click.
  if(drag)swallow=true
  clear()
 }
 document.addEventListener('pointercancel',e=>{
  if(drag?.id===e.pointerId)cancel()
 })
 window.addEventListener('blur',cancel)
 return cancel
}
