import {pixelSprite} from './pixel-sprite.js'
import {weddingPortrait} from './developing-tray.js'
import {paint} from './room-art.js'
import {person} from './town-people.js'
import {drawPhoto} from './wedding-photo.js'
import {stationPrint} from './negative-art.js'
import {print} from './print-art.js'

const ink='#1c1427',plum='#412138',wine='#82243c',red='#c83a40',coral='#ff7960',
 brass='#bd6442',gold='#ffbd60',paper='#fff2ca'
function tools(c){
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const box=(x,y,w,h,color,edge=ink)=>{
  r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,color)
 }
 const disc=(x,y,a,color)=>{
  for(let i=-a;i<=a;i++){
   const k=Math.round(Math.sqrt(a*a-i*i))
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 const glow=(x,y,a,color,limit=Infinity)=>{
  const g=c.createRadialGradient(x,y,0,x,y,a)
  g.addColorStop(0,color);g.addColorStop(1,'#ff401000')
  const left=Number.isFinite(limit)?Math.max(0,x-a):x-a
  r(left,y-a,Math.min(limit,x+a)-left,a*2,g)
 }
 return {r,box,disc,glow}
}

export function tent(c,x,y,t=0){
 c.save();c.translate(x,y)
 const {r,box,disc,glow}=tools(c)
 r(-43,-5,86,8,'#21152c66')
 box(-39,-53,78,53,plum)
 r(-36,-49,72,48,ink)
 // Part the velvet curtains around a slit of lamplight.
 for(let i=0;i<46;i++){
  const w=2+Math.floor(i*i/130)
  r(-w,i-47,2*w,1,i<32?red:coral)
  for(const s of [-1,1]){
   r(s*(w+2)-1,i-47,3,1,wine)
   r(s*w,i-47,1,1,gold)
  }
 }
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  for(let i=0;i<43;i++){
   const a=27+Math.round(Math.sin(i/17)*5)
   r(a-7,i-44,10,1,plum);r(a-1,i-44,3,1,wine)
   r(a+3,i-44,1,1,red)
  }
  box(23,-22,15,5,brass);r(24,-21,12,1,gold)
  r(24,-17,1,8,brass);disc(24,-9,2,gold)
  c.restore()
 }
 glow(0,-11,25,'#ff823666')
 box(-19,-4,38,5,brass);r(-17,-3,34,1,gold)
 // Striped bell roof and scalloped fringe.
 for(let i=0;i<35;i++){
  const w=3+Math.round(40*(i/34)**1.4)
  r(-w,-84+i,2*w,1,ink)
  for(const [f,col] of [[.9,wine],[.72,red],[.6,plum],[.4,ink],[.28,wine]]){
   const a=Math.round(w*f)
   r(-a,-84+i,2*a,1,col)
  }
 }
 for(let i=-3;i<=3;i++){
  disc(12*i,-49,6,ink);disc(12*i,-50,5,i%2?wine:plum)
  r(12*i,-44,1,3,brass);r(12*i-1,-42,3,2,gold)
 }
 r(-43,-52,86,2,brass);r(-42,-52,84,1,gold)
 box(-11,-89,22,10,brass);box(-8,-87,16,6,plum)
 box(-22,-83,44,28,brass);box(-20,-81,40,24,ink)
 r(-19,-80,38,5,gold);r(-19,-74,38,1,brass)
 box(10,-79,8,4,paper);disc(-15,-70,2,red)
 for(const [a,col] of [[13,ink],[12,brass],[11,gold],[10,brass],[9,ink],[7,'#405069'],[5,ink]])disc(0,-68,a,col)
 r(-5,-73,4,3,paper);r(3,-65,2,2,'#83bdc5')
 if(Math.sin(t*2)>.98)glow(-4,-72,10,'#fffadaaa')
 c.restore()
}

import {prints} from './town-rules.js'
import {sites} from './town-map.js'
import {anchor} from './town-geometry.js'
export const darkroom=pixelSprite(darkroomPixels,480,320,0)
function darkroomPixels(c,t=0,after=true){
 c.save()
 const {r,box,disc,glow}=tools(c)
 r(0,0,480,320,ink)
 for(let y=128;y<288;y+=32)for(let x=32;x<448;x+=32){
  r(x,y,32,32,'#321a2c')
  r(x,y,31,31,(x+y)%64?'#522839':'#4a2436')
  r(x+1,y,29,1,'#653043');r(x+1,y+30,29,1,plum)
  disc(x,y,2,'#361c30')
 }
 // Velvet folds and the brass rail along the back of the workbench.
 for(let x=0;x<480;x+=24){
  r(x+3,0,18,119,plum);r(x+6,0,10,119,'#602038')
  r(x+7,0,3,119,wine);r(x+19,0,1,119,'#70263e')
 }
 r(0,118,480,9,plum);r(0,118,480,2,brass)
 for(const s of [-1,1]){
  c.save();c.translate(s===1?0:480,0);c.scale(s,1)
  box(0,0,30,320,plum)
  for(let y=4;y<310;y+=48){
   box(4,y,21,43,'#31172e');r(6,y+1,1,40,wine)
   r(2,y+43,26,2,brass)
  }
  for(let i=0;i<6;i++)box(32+i*31,288,31,32,plum)
  // Sagging cords with small contact prints.
  for(let i=0;i<=240;i++){
   const y=8+Math.round(29*Math.sin(Math.PI*i/240))
   r(i,y,1,2,ink);r(i,y,1,1,brass)
  }
  for(const x of [44,81,118,159,197]){
   const y=8+Math.round(29*Math.sin(Math.PI*x/240))
   r(x-10,y+4,26,30,ink);r(x-12,y+2,26,29,'#e7ae94')
   r(x-9,y+5,20,20,'#a04a4e');disc(x+5,y+10,3,'#f8af7b')
   for(let j=0;j<10;j++)r(x-9,y+15+j,4+j,1,plum)
   r(x-9,y+23,20,2,plum)
   box(x-2,y-3,5,10,brass);r(x-1,y-2,1,7,gold)
  }
  // Sink, enamel developing trays, amber bottles and a gooseneck tap.
  box(23,87,111,41,plum);r(24,88,109,20,'#743040')
  r(24,108,109,3,brass);r(24,111,109,1,ink)
  for(const x of [29,80]){
   box(x,113,48,13,'#582238');r(x+18,116,12,2,brass)
   box(x,91,46,15,'#cb8577');box(x+3,93,40,10,plum)
   r(x+5,95,36,2,red);r(x+11,97,21,5,'#f1ac8d')
  }
  box(32,69,7,26,'#ab6865');box(33,67,22,7,'#ab6865')
  r(35,68,17,1,paper);box(49,70,6,9,brass)
  r(51,80+Math.floor(t*13)%16,2,3,coral)
  for(const x of [81,98,114]){
   const y=x===98?58:67
   box(x+3,y,8,12,brass);box(x+2,y,10,4,ink)
   box(x,y+9,14,82-y,wine);r(x+2,y+11,2,9,red)
   r(x+1,81,12,6,'#efaa78');r(x+5,83,4,2,wine)
  }
  c.restore()
 }
 for(let i=0;i<4;i++){
  r(214,288+i*8,52,7,brass);r(214,289+i*8,52,6,plum)
  r(220,288+i*8,40,7,wine);r(222,288+i*8,36,1,red)
  for(const x of [222,257])r(x,288+i*8,1,7,gold)
 }
 for(const x of [18,240,462]){
  const y=x===240?36:54
  r(x-2,0,4,y,ink);box(x-11,y-6,22,26,red)
  r(x-8,y-3,16,19,coral);r(x-5,y,10,13,'#ffcea0')
  for(const j of [-7,17])box(x-14,y+j,28,6,brass)
  glow(x,y+7,92,'#ff280c99',480)
  glow(x,132,142,'#fa351536',480)
 }
 for(let i=0;i<480;i++)r(i,43+Math.round(11*Math.sin(i*Math.PI/480)),1,2,brass)
 // The print beside the drying tray is still intact.
 if(after){
  c.save();c.translate(390,58);c.rotate(-.07)
  r(-3,-3,54,39,paper)
  c.imageSmoothingEnabled=false
  c.drawImage(weddingPortrait(),0,0,48,33)
  box(19,-7,6,11,brass)
  c.restore()
 }
 // The same old photograph hangs here before the wedding.
 box(211,82,58,45,plum);box(213,84,54,41,paper)
 c.imageSmoothingEnabled=false
 c.drawImage(sitting(t,after),216,87,48,32)
 box(237,77,6,11,brass)
 for(const [id,portrait] of Object.entries(prints)){
  const [x]=anchor('darkroom',sites.darkroom[id])
  const kind=after?portrait.after:portrait.before
  r(x-30,61,68,74,'#180f22aa')
  r(x-33,56,66,74,paper)
  print(c,kind,x-30,59,0)
  for(const a of [x-22,x+18]){
   box(a,49,6,14,brass);r(a+1,50,2,11,gold);r(a+1,54,4,2,plum)
  }
 }
 c.restore()
}

// Keep the old sitting still. Only the wedding guests move.
let composite,antique,weddingLayer
export function sitting(t,after=true){
 if(!antique){
  antique=new OffscreenCanvas(192,128)
  const base=antique.getContext('2d')
  base.filter='grayscale(1)'
  base.drawImage(stationPrint(),0,0)
 }
 if(!after)return antique
 composite??=new OffscreenCanvas(192,128)
 const q=composite.getContext('2d')
 q.imageSmoothingEnabled=false
 if(!weddingLayer){
  weddingLayer=new OffscreenCanvas(480,320)
  drawPhoto(weddingLayer.getContext('2d'),1,true)
 }
 q.drawImage(antique,0,0)
 // Both exposures share the glass. The still wedding fades as the station resolves.
 q.save()
 q.globalAlpha=.22+.36*(.5+.5*Math.cos(t*1.6))
 q.drawImage(weddingLayer,48,24,384,260,0,0,192,128)
 q.restore()
 for(const [kind,x,dir] of [['groom',33,1],['mate',158,-1]]){
  const stride=Math.sin(t*2)*dir
  q.save()
  q.translate(x+Math.round(5*stride),62+Math.round(Math.abs(stride)*4))
  q.scale(2,2);q.translate(-16,0)
  person(q,kind,t)
  q.restore()
 }
 q.save()
 q.translate(64,62+Math.round(3*Math.sin(t*3)))
 q.scale(2,2)
 paint(q,'hero',t,'down',true)
 q.restore()
 return composite
}
