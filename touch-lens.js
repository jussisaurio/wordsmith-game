// A direct crop of the already rendered game. Do not recalculate hit areas
// or guess the intended target. The centre always denotes the contact point.
export function lensPosition(x,y,w,h,size=104){
 const left=Math.round(Math.max(4,Math.min(w-size-4,x-size/2)))
 const top=y>=size+48?y-size-44:y+44
 return {left,top:Math.round(Math.max(4,Math.min(h-size-4,top)))}
}
export function touchLens(){
 let lens,ctx,frame,source,x,y
 function paint(){
  const r=source.getBoundingClientRect()
  const u=Math.floor((x-r.left)*source.width/r.width)
  const v=Math.floor((y-r.top)*source.height/r.height)
  ctx.fillStyle='#101426'
  ctx.fillRect(0,0,50,50)
  ctx.drawImage(source,25-u,25-v)
  for(const [a,b,w,h] of [[19,25,4,1],[28,25,4,1],[25,19,1,4],[25,28,1,4]]){
   ctx.fillStyle='#101426'
   ctx.fillRect(a-1,b-1,w+2,h+2)
   ctx.fillStyle='#fff0c8'
   ctx.fillRect(a,b,w,h)
  }
  frame=requestAnimationFrame(paint)
 }
 function hide(){
  if(!source)return
  source=null
  cancelAnimationFrame(frame)
  lens.hidden=true
 }
 function show(canvas,e){
  if(e.pointerType!=='touch'||!canvas?.getBoundingClientRect)return hide()
  if(!lens){
   lens=document.createElement('canvas')
   lens.width=lens.height=50
   lens.id='touchLens'
   lens.setAttribute('aria-hidden','true')
   ctx=lens.getContext('2d')
   document.body.append(lens)
  }
  x=e.clientX;y=e.clientY
  const scale=Math.max(2,Math.floor(canvas.getBoundingClientRect().width/canvas.width)+1)
  const size=50*scale+4
  lens.style.width=lens.style.height=size+'px'
  const {left,top}=lensPosition(x,y,innerWidth,innerHeight,size)
  lens.style.left=left+'px'
  lens.style.top=top+'px'
  lens.hidden=false
  if(!source){source=canvas;paint()}
  return true
 }
 return {show,hide}
}
