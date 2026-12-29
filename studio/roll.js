import {keyName,pitchName,stepsIn,stepsPerBar} from './notes.js'
import {timeAt,stepAt} from '../score.js'

const top=26
export const ink=['#136157','#be542f','#6553aa','#126a9c','#9e3861','#89580e']
export function pianoRoll(canvas,cursor,select,seek){
 const c=canvas.getContext('2d')
 let left=42,score,track,selection,bar=0,base=42,width,height,cols,rows,dx,dy,first
 const bars=()=>Math.min(score.bars,width<550?2:4)
 function frame(){
  const dpr=window.devicePixelRatio||1
  width=canvas.clientWidth
  height=canvas.clientHeight
  canvas.width=Math.round(width*dpr)
  canvas.height=Math.round(height*dpr)
  c.setTransform(dpr,0,0,dpr,0,0)
  rows=Math.max(12,Math.min(42,Math.floor((height-top)/14)))
  if(!score)return
  paint()
 }
 function paint(){
  const kit=score.tracks[track].voice==='kit'
  left=kit?84:42
  bar=Math.max(0,Math.min(score.bars-bars(),bar))
  base=Math.max(24,Math.min(93-rows,base))
  const stride=stepsPerBar(score)
  first=bar*stride
  cols=stride*bars()
  dx=(width-left)/cols
  dy=(height-top)/rows
  const x=i=>left+(i-first)*dx,y=m=>top+(base+rows-1-m)*dy
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function label(color,x,y,text){c.fillStyle=color;c.fillText(text,x,y)}
  c.font='11px system-ui'
  rect('#edf0e7',0,0,width,height)
  for(let m=base;m<base+rows;m++){
   const sharp=pitchName(m).includes('♯')
   rect(sharp?'#eef0eb':'#fffef9',left,y(m),width,dy)
   if(sharp)rect('#637770',0,y(m),left-10,dy-1)
   if(kit)label(sharp?'#fff':'#204b45',4,y(m)+dy-2,keyName('kit',m))
   else if(m%12===0){
    rect('#d5dbce',left,y(m)+dy-1,width,1)
    label('#204b45',10,y(m)+dy-3,pitchName(m))
   }
  }
  for(let i=first;i<first+cols;i++){
   const strong=i%stride===0
   rect(strong?'#94a59b':i%score.division===0?'#d1d8ce':'#e5e9e2',Math.round(x(i)),top,1,height)
   if(strong)label('#35514b',x(i)+6,17,i/stride+1)
  }
  c.save()
  c.beginPath()
  c.rect(left,top,width-left,height-top)
  c.clip()
  function draw(index){
   const active=index===track
   for(const [j,[at,midi,len,vel]] of score.tracks[index].notes.entries()){
    if(at>=first+cols||at+len<=first||midi<base||midi>=base+rows)continue
    const a=x(at),b=y(midi),w=Math.max(2,len*dx-1)
    c.globalAlpha=active ? .68+.32*vel/127 : .23
    rect(ink[index%ink.length],a,b+1,w,dy-2)
    if(active&&j===selection){
     c.globalAlpha=1
     c.strokeStyle='#132927'
     c.lineWidth=2
     c.strokeRect(a,b+1,w,dy-2)
     rect('#ffc76c',a+1,b+2,w-2,3)
    }
   }
  }
  score.tracks.forEach((_,i)=>{if(i!==track)draw(i)})
  draw(track)
  c.restore()
  document.getElementById('bars').textContent='Bars '+(bar+1)+'–'+(bar+bars())
  document.getElementById('prev').disabled=bar===0
  document.getElementById('next').disabled=bar+bars()>=score.bars
 }
 function scroll(delta){
  bar+=delta*bars()
  paint()
 }
 function vertical(delta){base+=delta;paint()}
 function show(song,index,note,focus=false,reset=false){
  score=song
  track=index
  selection=note
  if(reset)bar=0
  const notes=score.tracks[track].notes
  if(focus&&notes.length){
   const pitches=notes.map(n=>n[1]).sort((a,b)=>a-b)
   base=pitches[Math.floor(pitches.length/2)]-Math.floor(rows/2)
  }
  if(note>=0){
   const [at,midi]=notes[note]
   if(midi<base||midi>=base+rows)base=midi-Math.floor(rows/2)
   const position=Math.floor(at/stepsPerBar(score))
   if(position<bar||position>=bar+bars())bar=position
  }
  paint()
 }
 function tick(time,follow){
  if(!score)return
  const step=Math.min(stepsIn(score)-.00001,stepAt(score,time))
  const inside=step>=first&&step<first+cols
  if(!inside&&follow){
   bar=Math.floor(step/cols)*bars()
   paint()
  }
  cursor.hidden=!follow&&!inside
  cursor.style.left=(left+(step-first)*dx)+'px'
 }
 canvas.onclick=e=>{
  if(!score||e.offsetX<left)return
  const step=first+Math.floor((e.offsetX-left)/dx)
  if(e.offsetY<top)return seek(timeAt(score,step))
  select(step,base+rows-1-Math.floor((e.offsetY-top)/dy))
 }
 new ResizeObserver(frame).observe(canvas)
 frame()
 return {show,scroll,vertical,tick}
}
