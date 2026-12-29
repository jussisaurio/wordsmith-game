export function inspectLayout({width,height,dpr,pageWidth,pageHeight,unreachable,board,expected,words,misses,spill,growth,captions},baseline){
 const issues=[]
 if(captions?.moved)issues.push('Captions shift pack '+captions.moved+' times ('+captions.first+')')
 if(captions?.clipped)issues.push('Overflowing captions '+captions.clipped+' ('+captions.first+')')
 if(growth?.moved)issues.push('Items shift on pickup '+growth.first+' ('+growth.moved+' shifts)')
 if(pageHeight>height)issues.push('Page too tall by '+(pageHeight-height)+'px')
 if(unreachable)issues.push('Unreachable words '+unreachable)
 if(pageWidth>width+1)issues.push('Page too wide by '+(pageWidth-width)+'px')
 if(expected!==words)issues.push('Expected '+expected+' words')
 if(board.left<-.51||board.top<-.51||board.left+board.width>width+.51||board.top+board.height>height+.51)
  issues.push('Board extends outside viewport')
 if(!board.width||Math.abs(board.width*2/3-board.height)>.51)issues.push('Check aspect ratio')
 const pitch=board.width*dpr/480
 if(pitch>=1&&Math.abs(Math.round(pitch)-pitch)>.001)issues.push('Fractional pixel pitch')
 if(baseline&&['top','left','width','height'].some(k=>Math.abs(board[k]-baseline[k])>.51))
  issues.push('Board moved between saves')
 if(misses.length)issues.push('Blocked tiles '+misses.join(', '))
 if(spill>1)issues.push('Inventory too wide by '+spill+'px')
 return issues
}

// Work on a detached copy of the visible controls. Add one real word at
// a time and force layout, without replaying inputs or editing game state.
export function packGrowth(doc){
 const main=doc.querySelector('main').cloneNode(true)
 const rack=main.querySelector('#rack'),count=main.querySelector('#size')
 const items=[...rack.children]
 if(items.length<2)return {steps:0,moved:0,first:null}
 const issues=[]
 main.style.cssText='position:absolute;left:0;top:0;visibility:hidden;pointer-events:none'
 rack.replaceChildren()
 doc.body.append(main)
 try{
  let previous=[]
  for(const [i,button] of items.entries()){
   rack.append(button)
   count.textContent=(i+1)+(i?' words':' word')
   const current=items.slice(0,i+1).map(node=>{
    const {left,top}=node.getBoundingClientRect()
    return {left,top}
   })
   const shift=previous.findIndex(({left,top},j)=>
    Math.abs(left-current[j].left)>.51||Math.abs(top-current[j].top)>.51)
   if(shift>=0)issues.push({at:i+1,index:shift})
   previous=current
  }
  return {steps:items.length-1,moved:issues.length,first:issues[0]?.at??null}
 }finally{main.remove()}
}

// Exercise the real font and word wrapping. No inspection should move the
// target out from under the pointer and thereby cancel itself.
export function captionGrowth(doc,lines){
 const main=doc.querySelector('main').cloneNode(true)
 main.style.cssText='position:absolute;left:0;top:0;visibility:hidden;pointer-events:none'
 const caption=main.querySelector('#speech'),rack=main.querySelector('.inventory')
 caption.textContent=''
 doc.body.append(main)
 try{
  const {top}=rack.getBoundingClientRect()
  let moved=0,clipped=0,first
  for(const [key,line] of lines){
   caption.textContent=line
   const shift=Math.abs(rack.getBoundingClientRect().top-top)
   const spill=caption.scrollHeight-caption.clientHeight
   if(shift>.51)moved++
   if(spill>1)clipped++
   if((shift>.51||spill>1)&&!first)first=key
  }
  return {steps:lines.length,moved,clipped,first}
 }finally{main.remove()}
}

// Page in both directions using the player's controls. Setting scrollTop
// directly could conceal a broken pager or skip over a tall word.
export function reachWords(doc){
 const rack=doc.getElementById('rack')
 const at=rack.scrollTop,words=[...rack.children]
 const [up,down]=doc.getElementById('rackPager').children
 const missed=new Set()
 try{
  for(const button of [down,up]){
   const seen=new Set()
   for(let i=0;i<=words.length+1;i++){
    const box=rack.getBoundingClientRect()
    for(const node of words){
     const r=node.getBoundingClientRect()
     if(r.top<box.top-1||r.bottom>box.bottom+1)continue
     const target=doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
     if(node.contains(target))seen.add(node)
    }
    const before=rack.scrollTop
    if(!button.clientHeight||button.disabled)break
    button.click()
    if(before===rack.scrollTop)break
   }
   for(const node of words)if(!seen.has(node))missed.add(node)
  }
  return missed.size
 }finally{rack.scrollTop=at}
}
