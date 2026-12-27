import {modelRail} from './museum-model.js'
import {cameraExhibit} from './museum-camera.js'

const ink='#20182e',plum='#432334',oak='#793637',cedar='#ac5337',copper='#d87740',
 brass='#ed9b47',gold='#ffd276',ivory='#fff6ca',jade='#286057',teal='#183a42'

const gallery=new Map()
export function museum(c,t=0,motion,elapsed=Infinity,reduce=false){
 const lit=motion==='posters'&&elapsed<5
 if(typeof OffscreenCanvas==='undefined')walls(c,lit)
 else{
  if(!gallery.has(lit)){
   const layer=new OffscreenCanvas(480,320)
   walls(layer.getContext('2d'),lit)
   gallery.set(lit,layer)
  }
  c.drawImage(gallery.get(lit),0,0)
 }
 modelRail(c,t,motion==='model'?elapsed:Infinity,reduce)
 cameraExhibit(c,t,motion==='cutaway'?elapsed:Infinity,reduce)
}
function walls(c,lit){
 c.save()
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function panel(x,y,w,h,body,lip=copper){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,body)
  r(x+1,y+1,w-2,1,lip);r(x+1,y+1,1,h-2,lip)
  r(x+2,y+h-3,w-3,2,'#24132d66')
 }
 function stud(x,y){
  r(x-1,y-2,3,5,plum);r(x-2,y-1,5,3,plum)
  r(x-1,y-1,3,3,brass);r(x-1,y-1,2,2,gold)
 }
 function glow(x,y,size,color){
  const g=c.createRadialGradient(x,y,0,x,y,size)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  r(x-size,y-size,size*2,size*2,g)
 }
 // Parquet squares with alternating grain.
 r(0,0,480,320,ink)
 for(let j=4;j<=8;j++)for(let i=1;i<=13;i++){
  c.save();c.translate(i*32,j*32)
  if((i+j)%2){c.translate(32,0);c.rotate(Math.PI/2)}
  r(0,0,31,31,'#853b37')
  for(let k=0;k<4;k++){
   const y=k*8
   r(0,y,31,7,['#bf6544','#b65d40','#c56a45'][(i+j+k)%3])
   r(0,y,31,1,'#da8151')
   for(let p=0;p<3;p++)r((i*3+j*5+k*11+p*7)%21,y+2+p,4+p*3,1,p===1?'#71274233':'#ffb66644')
  }
  c.restore()
 }
 r(32,128,416,10,'#31132b48');r(32,128,416,4,'#31132b66')
 for(const x of [0,448])for(let y=128;y<288;y+=32){
  panel(x,y,32,32,oak);panel(x+5,y+4,22,24,plum,cedar)
  panel(x+10,y,12,32,oak);r(x+13,y+1,2,30,cedar)
 }
 panel(0,288,480,32,oak)
 for(let x=0;x<480;x+=48)panel(x+2,293,44,21,plum,cedar)
 panel(0,287,480,6,cedar,brass)
 // Silk walls, walnut rails and the open north gallery.
 for(const x of [0,256]){
  r(x,0,224,128,teal)
  for(let i=0;i<224;i+=16){
   r(x+i+1,0,12,116,jade)
   for(let j=19;j<112;j+=16){
    r(x+i+6,j,2,6,'#397567');r(x+i+4,j+2,6,2,'#397567')
   }
  }
  panel(x,0,224,12,oak,brass);r(x,5,224,2,plum)
  panel(x,112,224,16,oak);r(x,116,224,3,cedar)
 }
 for(let y=0;y<128;y+=16){
  r(224,y,32,15,'#61839b');r(224,y,32,2,'#a5c7ce')
 }
 glow(240,9,92,'#9bdeff77')
 for(const x of [16,214,266,464]){
  panel(x-7,0,15,128,oak);r(x-4,0,3,120,cedar)
  for(const y of [8,17,105,114])panel(x-10,y,20,8,cedar,brass)
 }
 // Gilt frame and a painted school class.
 panel(42,22,164,97,plum)
 panel(40,19,164,97,cedar,gold)
 panel(44,23,156,89,brass,ivory)
 panel(48,27,148,81,plum,gold)
 panel(51,30,142,75,gold,brass)
 for(const x of [45,198])for(const y of [24,110])stud(x,y)
 for(const x of [114,122,130])stud(x,14+Math.abs(x-122)/2)
 const brown='#503033',umber='#8b563a',sand='#d69d62',buff='#f7d79a'
 r(55,34,134,67,buff)
 for(let x=55;x<189;x+=17)r(x,34,3,43,sand)
 r(55,40,134,4,umber);r(55,65,134,36,sand)
 r(55,84,134,17,umber)
 function passenger(x,y,hat,coat){
  r(x-11,y+15,23,19,brown);r(x-9,y+17,19,17,coat)
  r(x-3,y+17,7,9,buff);r(x-1,y+20,3,10,brown)
  r(x-8,y,17,18,brown);r(x-6,y+3,13,13,sand)
  r(x-5,y+3,10,11,buff)
  for(const dx of [-4,3])r(x+dx,y+7,2,3,brown)
  r(x-3,y+12,7,2,brown)
  r(x-7,y-hat,15,hat+4,brown);r(x-10,y+2,21,2,brown);r(x-6,y,13,1,sand)
 }
 r(64,39,116,29,brown);r(66,41,112,25,teal)
 for(let i=0;i<5;i++){
  r(75+i*5,45,3,1,buff);r(76+i*5,46,1,2,buff)
 }
 for(const x of [70,96,122,148,174])passenger(x,52,x%3+3,umber)
 for(const x of [83,109,135,161])passenger(x,67,4,x===161?jade:brown)
 r(55,34,134,67,'#ef953431')
 panel(105,106,35,7,brass,gold);r(111,109,23,1,umber)
 // Lithographs behind the old cinema marquee.
 panel(284,15,162,100,plum,gold)
 panel(281,12,168,10,cedar,brass)
 panel(281,110,168,11,cedar,brass)
 for(let i=0;i<20;i++)for(const y of [16,114]){
  r(287+i*8,y,3,3,lit?'#fffbd3':brass)
 }
 for(let i=0;i<3;i++){
  const x=290+i*51
  c.save();c.translate(x,25)
  panel(0,0,48,82,lit?ivory:sand,brass)
  const sky=['#367486','#a44052','#503564'][i]
  r(3,3,42,66,sky)
  for(let j=-13;j<=13;j++){
   const w=Math.round(Math.sqrt(169-j*j))
   r(28-w,23+j,2*w,1,lit?ivory:gold)
  }
  for(let j=0;j<5;j++)r(3,40+j*5,42,5,j%2?plum:teal)
  if(i===0){
   // Station canopy, smoke and locomotive.
   for(let j=0;j<6;j++)r(4+j*4,7+j*2,9,5,ivory)
   r(5,32,14,18,ink);r(3,29,18,4,ink);r(8,35,7,8,gold)
   r(15,38,24,13,ink);r(26,24,7,15,ink);r(24,22,11,5,plum)
   r(36,39,5,5,ivory)
   for(let j=0;j<3;j++){r(7+j*12,49,9,8,ink);r(9+j*12,51,5,4,copper)}
  }else if(i===1){
   for(let j=0;j<29;j++){
    const w=4+Math.floor(j/7)
    r(18-w,21+j,w*2,1,j%14<7?ivory:cedar)
   }
   r(10,19,16,4,ink);r(13,11,10,8,plum);r(15,13,6,6,gold)
   for(let j=0;j<5;j++)r(17-j,7+j,j*2+2,1,ink)
   for(let j=0;j<4;j++)r(6+j*8,52+j%2*4,11,2,ivory)
  }else{
   // Gulls over the stack.
   for(const [x,h] of [[11,20],[25,32],[35,14]])for(let j=0;j<h;j++){
    const w=2+Math.floor(j/4)
    r(x-w,56-h+j,w*2,1,ink);r(x-w,56-h+j,w,1,umber)
   }
   for(const [x,y] of [[12,13],[25,19],[32,11]]){
    r(x-4,y,4,2,ink);r(x+1,y,4,2,ink);r(x,y+2,1,1,ink)
   }
  }
  r(3,62,42,7,ink)
  for(let j=0;j<42;j+=5)r(4+j,64,2,3,sand)
  r(7,73,34,2,plum);r(13,77,22,1,umber)
  c.restore()
 }
 for(const x of [16,464])for(const y of [68,194]){
  panel(x-6,y-9,13,19,brass,gold);r(x-4,y-7,9,14,ivory)
  for(const dy of [-13,7])panel(x-9,y+dy,19,6,oak,gold)
  stud(x,y+15)
  glow(x,y,55,'#ffb54191')
 }
 c.restore()
}
