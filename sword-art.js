import {paint} from './room-art.js'
import {tools} from './works-art.js'

const ink='#201b31',gold='#ffbd40',light='#fff5ab',white='#ffffed'
const clamp=n=>Math.min(1,Math.max(0,n))
const smooth=n=>clamp(n)**2*(3-2*clamp(n))

export function drawSwing(c,x,y,face,t,progress,reduce){
 const {r,line,oval}=tools(c)
 const up=face==='up',side=face==='left'||face==='right'
 const forward={right:0,down:90,left:180,up:270}[face]
 const sign=face==='right'?1:-1
 const p=reduce ? .45 : clamp(progress)
 const wind=smooth(p/.2),cut=smooth((p-.2)/.5),recover=smooth((p-.7)/.3)
 const angle=(forward+sign*(-36-34*wind+140*cut-26*recover))*Math.PI/180
 const reach=7+4*Math.sin(cut*Math.PI)-3*recover
 const dx=Math.cos(angle),dy=Math.sin(angle)
 const a=x+(side?(face==='right'?4:-4):up?4:-4),b=y-1
 const point=(d,n=0)=>[Math.round(a+dx*d-dy*n),Math.round(b+dy*d+dx*n)]
 const stroke=(u,v,w,col)=>line(u[0]-Math.floor(w/2),u[1]-Math.floor(w/2),v[0]-Math.floor(w/2),v[1]-Math.floor(w/2),w,col)
 const body=()=>{
  c.save();c.translate(x-19,y-23);c.scale(1.1875,1.1875)
  paint(c,'swing',t,face,false)
  c.restore()
 }
 // A tapered trail follows the tip only during the quick part of the cut.
 if(!reduce&&p>.2&&p<.78){
  const arc=Math.min(1.34,cut*2.44,15*(.78-p))
  for(let i=0;i<60;i++){
   const u=i/60,h=angle-sign*arc*(1-u)
   const d=reach+21+3*u
   const streak=(radius,size,color)=>r(a+Math.cos(h)*radius-Math.floor(size/2),b+Math.sin(h)*radius-Math.floor(size/2),size,size,color)
   streak(d,1+Math.floor(u*4),u<.35?gold:light)
   if(u>.3)streak(d+1,2,white)
   if(i%19<12)streak(d-5,1,gold)
  }
 }
 if(!up)body()
 // Sleeve, fist, red grip and brass pommel.
 const grip=point(reach),guard=reach+4
 stroke([a,b],grip,8,ink);stroke([a,b],grip,6,'#147070')
 stroke([a,b],point(reach*.6),3,'#29a98d')
 stroke(point(reach-5),point(guard),4,ink);stroke(point(reach-5),point(guard),2,'#de4b32')
 oval(...point(reach-5),2,2,ink);oval(...point(reach-5),1,1,gold)
 oval(...grip,3,3,ink);oval(...grip,2,2,'#ffd18b')
 // Bevels meet at the point.
 for(let i=20;i>=0;i--){
  const w=i<16?2:Math.floor((20-i)/2)
  const [u,v]=point(guard+i)
  r(u-w-1,v-w-1,2*w+4,2*w+4,ink)
 }
 for(let i=0;i<=20;i++){
  const w=i<16?2:Math.floor((20-i)/2)
  for(let j=-w;j<=w;j++)r(...point(guard+i,j),2,2,j<0?'#84b6d2':white)
 }
 for(const [w,col] of [[4,ink],[2,gold]])stroke(point(guard,-6),point(guard,6),w,col)
 oval(...point(guard),3,3,ink);oval(...point(guard),2,2,gold)
 r(...point(guard),2,2,light)
 if(!reduce&&p>.32&&p<.61){
  const [u,v]=point(guard+20)
  r(u-4,v,9,1,light);r(u,v-4,1,9,light);r(u-1,v-1,3,3,white)
 }
 if(up)body()
}

const tufts=new Map()
export function drawGrass(c,x,y,n,cut){
 const variant=n%7,key=variant+(cut?7:0)
 if(!tufts.has(key)){
  const sprite=new OffscreenCanvas(32,40)
  paintTuft(sprite.getContext('2d'),16,24,variant,cut)
  tufts.set(key,sprite)
 }
 c.drawImage(tufts.get(key),x-16,y-24)
}

function paintTuft(c,x,y,n,cut){
 const {r,oval,line}=tools(c)
 for(const [a,b] of [[-6,-3],[6,-4],[0,2],[-7,8],[6,9]]){
  const u=x+a+(n+b+6)%3-1,v=y+b+2+(n+a+8)%3
  oval(u,v,7,2,cut?'#69813e':'#425d37')
  for(let i=-2;i<=2;i++){
   const k=(n*31+a*5+b*29+i*4+300)%7
   const h=cut?2+k%2:6+k
   const l=u+2*i,d=cut?0:i+(k%3-1)
   line(l-1+d,v-h,l,v-1,2,cut?'#a1ae48':'#284e36')
   if(cut){r(l-1,v-h,2,1,'#e5d36a');continue}
   line(l,v-2,l+d,v-h,2,'#326436')
   line(l,v-4,l+d,v-h,1,k%2?'#86b648':'#65a445')
   line(l+d,v-h,l+d+Math.sign(d),v-h-2,1,k%2?'#d6e65f':'#a3d342')
  }
 }
}

export function drawClippings(c,x,y,n,age){
 const {r,line}=tools(c)
 for(let i=0;i<14;i++){
  const p=age/(.28+.047*(i%4))
  if(p>=1)continue
  const h=(i*2.4+n)*1.03
  const a=Math.round(x+Math.sin(h)*(6+26*p))
  const b=Math.round(y+Math.cos(h)*(5+18*p)-4*p*(1-p)*(14+i%5*5))
  const angle=h+p*8
  line(a,b,a+Math.round(Math.cos(angle)*4),b+Math.round(Math.sin(angle)*4),2,i%2?'#386b34':'#84bd3e')
  r(a,b,2,1,'#eaf97a')
 }
}
