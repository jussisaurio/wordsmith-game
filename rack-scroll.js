// Page by real rows. Compound names, an attached load and pixel density
// can all change the row height. Always reveal the first obscured tile.
export function pageOffset(rows,top,height,down){
 const edge=top+height
 // The last word in a flex line may be shorter than its neighbours.
 const lines=[]
 for(const row of rows){
  const line=lines.at(-1)
  if(line&&Math.abs(line.top-row.top)<.51)line.bottom=Math.max(line.bottom,row.bottom)
  else lines.push({...row})
 }
 if(down){
  const next=lines.find(row=>row.bottom>edge+1)
  if(!next)return edge
  if(next.bottom-next.top>height)return Math.min(edge-5,next.bottom+7-height)
  return Math.max(next.top-5,next.bottom-height)
 }
 const prev=lines.findLast(row=>row.top<top-1)
 if(!prev)return 0
 if(prev.bottom-prev.top>height)return Math.max(top-height+5,prev.top-5)
 return Math.min(prev.bottom+7-height,prev.top)
}

export function rackScroll(rack,pager){
 const [up,down]=pager.children
 function update(){
  const limit=rack.scrollHeight-rack.clientHeight
  pager.hidden=limit<=1
  up.disabled=rack.scrollTop<=1
  down.disabled=rack.scrollTop>=limit-1
 }
 function page(forward){
  const top=rack.scrollTop
  const origin=rack.getBoundingClientRect().top-top
  const rows=Array.from(rack.children,node=>{
   const box=node.getBoundingClientRect()
   return {top:box.top-origin,bottom:box.bottom-origin}
  })
  const next=pageOffset(rows,top,rack.clientHeight,forward)
  const max=rack.scrollHeight-rack.clientHeight
  const last=rows.at(-1)
  // If only the shadow padding remains, include it in this click when
  // doing so wouldn't cut the first visible button off at the other end.
  const final=last&&next+ rack.clientHeight>=last.bottom
  rack.scrollTop=forward&&final&&rows.every(r=>r.top<next||r.top>=max)?max:next
  update()
 }
 up.onclick=()=>page(false)
 down.onclick=()=>page(true)
 rack.addEventListener('scroll',update)
 const resize=new ResizeObserver(update)
 resize.observe(rack)
 new MutationObserver(update).observe(rack,{childList:true})
 document.fonts.ready.then(update)
 update()
}

// The words themselves remain drag handles. Hovering over a scroll
// control during a captured drag pages through the rack without dropping.
export function dragPager(){
 let active,timer
 function stop(){
  clearInterval(timer)
  active=null
 }
 return {stop,over(hit){
  const button=hit?.closest?.('#rackPager button')
  if(!button||button.disabled){stop();return !!button}
  if(button!==active){
   stop()
   active=button
   timer=setInterval(()=>{
    if(active.disabled||!active.isConnected)return stop()
    active.click()
   },360)
  }
  return true
 }}
}
