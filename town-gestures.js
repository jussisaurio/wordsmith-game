// One pointer owns a gesture. A tap remains a native click until the pointer
// crosses the drag threshold or a deliberate long press completes.
export function gestures({canvas,cell,rackAt,aim,carry,collectInto,combine,separate,stopWalk,pickup,preview}){
 if(!document.addEventListener)return ()=>{}
 const pack=document.querySelector('.inventory')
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
 let drag=null,swallow=false,over=null
 function current({n,sceneId,word}){
  const item=pickup(n)
  return item?.id===sceneId&&item.word===word
 }
 function clear(){
  if(!drag)return
  stopHold()
  if(drag.moved)preview(null,-1)
  over?.classList.remove('over');over=null
  ghost.hidden=true
  drag=null
 }
 document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||drag)return
  swallow=false
  if(e.button!==0)return
  const b=e.target.closest('#rack button')||(e.target===canvas&&rackAt?.(e))
  if(!b&&e.target!==canvas)return
  const n=b?null:cell(e),item=b||pickup(n)
  if(!item)return
  const {word}=item,sceneId=b?null:item.id
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,word,n,b,sceneId,handle:e.target===canvas?canvas:b}
  if(b){
   b.style.setProperty?.('--hold',holdMs+'ms')
   b.classList.add('holding')
  }
  drag.timer=setTimeout(()=>{
    const held=drag
    swallow=true;clear()
    if(b)separate(b.key??word)
    else if(current(held))aim(n,'take')
  },holdMs)
 })
 document.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.moved){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return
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
  over=dropTarget(hit,drag.b)
  over?.classList.add('over')
  preview(drag.word,hit===canvas?cell(e):-1,drag.b?.key??drag.sceneId)
 })
 document.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const held=drag
  const {word,n,b,moved}=held
  clear()
  if(!moved)return
  swallow=true
  const hit=document.elementFromPoint(e.clientX,e.clientY)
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
  if(swallow&&e.detail){swallow=false;e.stopPropagation();e.preventDefault()}
 },true)
 document.addEventListener('contextmenu',e=>{
  if((e.pointerType==='touch'||swallow)&&(e.target===canvas||e.target.closest('#rack'))){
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
