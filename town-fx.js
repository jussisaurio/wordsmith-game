// The caller owns the sprite. Its shadow, wake and floating particles are
// painted in local floor coordinates so that they can lag behind its motion.
const {sin,cos,round,PI}=Math
const cycle=x=>x-Math.floor(x)
const gold='#ffdc61',cream='#fff6bf',sky='#76cfe6',foam='#cefcf4'
import * as standard from './town-catalog.js'
export function effect(c,w,t=0,catalog=standard){
 let dx=0,dy=0
 const rect=(x,y,width,height,color)=>{
  c.fillStyle=color
  c.fillRect(round(x),round(y),width,height)
 }
 const dot=(x,y,color)=>rect(x,y,1,1,color)
 const glint=(x,y,col)=>{
  rect(x-1,y,3,1,col);rect(x,y-1,1,3,col);dot(x,y,'#ffffff')
 }
 const halo=(x,y,r,color)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,'rgba(255,230,110,0)')
  rect(x-r,y-r,2*r,2*r,g)
 }
 const ripple=(x,y,age,size)=>{
  const width=round(4+age*size)
  const h=round(width*.3)
  const col=age<.45?foam:age<.74?sky:'#abeaff80'
  for(const sign of [-1,1]){
   rect(x-width/2,y+h*sign,width,1,col)
   rect(x+sign*width,y-1,1,3,col)
   for(const side of [-1,1])rect(x+side*width*.8-1,y+sign*h*.66,3,1,col)
  }
 }
 const wake=(x,y)=>{
  rect(x-13,y-2,26,4,'#2471ae99')
  rect(x-10,y-3,20,6,'#54c0de66')
  ripple(x,y,cycle(t*.82),15)
 }
 const dust=(color,period)=>{
  const f=cycle(t/period)
  if(f>.4)return
  for(let i=0;i<6;i++){
   const x=(i%2?-1:1)*(10+i+f*14),y=12-f*(10+i*3)
   rect(x,y,f<.2?2:1,1,color)
  }
 }
 c.save()
 switch(w){
 case 'BAR FLY':{
  // A lopsided loop, interrupted by a hiccup that sends the foam flying.
  const f=cycle(t/2.6)
  dx=4*sin(t*2.7)+sin(t*6.2)
  dy=1.5*sin(t*5)-3.5*Math.max(0,1-Math.abs(f-.08)*14)
  if(f<.36){
   const x=dx+11+sin(f*13)*2,y=dy-6-f*40
   if(f<.28){
    rect(x-1,y-2,3,1,cream);rect(x-1,y+2,3,1,gold)
    rect(x-2,y-1,1,3,cream);rect(x+2,y-1,1,3,cream)
    dot(x-1,y-1,'#ffffff')
   }else for(const side of [-1,1]){
    dot(x+side*4,y,cream);dot(x,y+side*4,cream)
   }
  }
  break
 }
 case 'FLY':
  dx=sin(t*11)+2*sin(t*4.8);dy=1.5*cos(t*9.5)-1
  break
 case 'FIREFLY':{
  dx=3*sin(t*2.1);dy=2*cos(t*3)-1
  const glow=.5+.5*sin(t*3.4)
  halo(dx-5,dy+3,18+round(9*glow),'rgba(255,244,68,'+(.35+.45*glow)+')')
  for(let i=0;i<4;i++){
   const f=cycle(t*.57+i*.25)
   const x=dx-7+sin(t*1.6+i*5)*(6+10*f),y=dy+4-18*f
   if(f<.8)dot(x,y,f<.4?cream:gold)
  }
  break
 }
 case 'BUTTERFLY':
  dx=4*sin(t*2.2);dy=2.5*sin(t*4.4)-1
  for(let i=0;i<5;i++){
   const f=cycle(t*.75+i*.2),past=t-f*1.33
   const x=4*sin(past*2.2)+(i%2?-1:1)*(9+6*f)
   const y=2.5*sin(past*4.4)+f*14
   if(f<.35)glint(x,y,cream)
   else if(f<.9)dot(x,y,f<.6?gold:'#ffa678')
  }
  break
 case 'FIRE':
  halo(0,3,22+round(2*sin(t*9)),'rgba(255,128,45,.65)')
  for(let i=0;i<6;i++){
   const f=cycle(t*(.7+i*.06)+i*.37)
   const x=sin(i*8)*8+3*sin(f*7+i)+3*f
   rect(x,1-23*f,1,f<.6?2:1,f<.6?gold:'#ff884b')
  }
  break
 case 'FIREWATER':
  // The liquor stays bottled. A tiny burst of sparks escapes the stopper.
  for(let i=-1;i<=1;i++){
   const f=cycle(t*.59)
   if(f<.33)dot(i*20*f,-12-35*f+40*f*f,i?gold:cream)
  }
  break
 case 'BEDROCK':
  dy=cycle(t/3.5)<.055?1:0
  dust('#d5b9a2',3.5)
  break
 case 'FLOUR':dust('#fff4d3',4.5);break
 case 'WATER BED':
 case 'WATERBED':{
  dx=1.5*sin(t*3);dy=1.5*cos(t*3)
  wake(0,11)
  for(const sign of [-1,1]){
   const f=cycle(t*.95+(sign===1?.5:0))
   if(f<.6)rect(sign*(11+f*11),9-35*f*(.6-f),2,2,foam)
  }
  break
 }
 case 'WATER':
  wake(0,10)
  ripple(3,10,cycle(t*.82+.5),9)
  break
 case 'WATERWHEEL':
  wake(0,12)
  for(let i=0;i<5;i++){
   const f=cycle(t*1.42+i*.2)
   rect(-12-f*6,5-11*f+19*f*f,1,2,i%2?foam:sky)
  }
  break
 case 'HONEY':
 case 'HONEYCOMB':
 case 'HONEY CAKE':
  for(let i=0;i<3;i++){
   const f=cycle(t*.41+i*.33)
   if(f<.24)glint(i%2?-12:11,-7+sin(i*4)*4-f*6,gold)
  }
  break
 case 'PANCAKE':
 case 'TEACAKE':
  for(let i=0;i<2;i++)for(let j=0;j<7;j++){
   const f=cycle(t*.58+i*.5+j*.05)
   if(f<.85)dot(i*9-5+2*sin(8*f+i),-5-f*14,'#fff5ceaa')
  }
  break
 }
 if(catalog.has(w,'bloom')){
  if(w==='WATER BUTTERCUP')ripple(0,8,cycle(t*.7),14)
  const honey=w==='HONEYFLOWER',hot=w==='FIRE-WHEEL'||w==='FIREWHEEL'
  for(let i=0;i<(honey?9:5);i++){
   const f=cycle(t*.35+i*.62)
   const x=sin(i*8.4)*(10+7*f)+2*cos(5*f+i),y=-2-f*16+2*cos(t*2+i)
   if(honey&&f>.4&&f<.53)glint(x,y,gold)
   else if(f<.9)dot(x,y,hot?'#ff8b38':i%2?cream:gold)
  }
 }
 c.restore()
 return {dx:round(dx),dy:round(dy)}
}

// Constant seeds keep the same scraps of paper visible from frame to frame.
const paper=['#ff7390','#ffcf4f','#fffddc','#73e4bd','#a4bcff','#f2a4e7']
export function confetti(c,t=0){
 c.save()
 for(let i=0;i<90;i++){
  const phase=i*2.39996
  const fall=cycle(i*.618034+t*(.095+.006*(i%9)))
  const turn=phase+t*(3+i%5)
  const x=round((i*137)%480+sin(phase+t*2)*8+sin(fall*PI*2)*12)
  const y=round(-6+fall*332)
  c.fillStyle=paper[i%paper.length]
  const wide=Math.abs(cos(turn))>.6
  c.fillRect(x,y,wide?3:1,wide?1:2)
  if(i%4===0)c.fillRect(x+(sin(turn)>0?1:-1),y+1,wide?2:1,2)
 }
 c.restore()
}
