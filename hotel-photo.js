import {pixelGrid} from './pixel-grid.js'
import {person} from './town-people.js'

const ink='#20182e',ivory='#fff6ca'
let photo

function photograph(){
 const c=pixelGrid(new OffscreenCanvas(200,110),{willReadFrequently:true})
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dark='#342e34',shade='#725c4a',stone='#c69c76',light='#ffedbe'
 r(0,0,200,110,'#efca98')
 for(const x of [6,142]){
  r(x,26,52,4,light);r(x+8,22,29,4,light);r(x+14,18,12,4,light)
 }
 // Copper dome, lantern and the long window galleries.
 r(99,5,2,9,dark);r(95,11,10,10,dark);r(97,13,6,6,light)
 for(let i=0;i<24;i++){
  const w=Math.round(Math.sqrt(576-(23-i)**2)*1.25)
  r(100-w,19+i,2*w,1,dark)
  for(const k of [-.85,-.44,.05,.53])r(100+Math.round(k*w),19+i,Math.floor(w*.3),1,shade)
  r(100-Math.round(w*.84),19+i,2,1,stone)
 }
 r(67,41,66,5,dark);r(69,42,62,2,light)
 for(let x=71;x<130;x+=8)r(x,46,5,10,shade)
 r(0,55,200,40,stone);r(0,54,200,4,shade);r(0,58,200,2,light)
 for(let x=5;x<200;x+=14){
  r(x,65,8,21,shade);r(x+1,63,6,22,dark)
  r(x+2,65,2,17,stone);r(x,71,8,2,shade);r(x-1,86,10,2,light)
 }
 r(0,94,200,16,shade)
 for(let i=0;i<6;i++)r(32-i*5,91+3*i,136+i*10,2,stone)
 r(47,64,106,28,dark)
 for(let x=48;x<=144;x+=16){
  r(x,64,9,28,stone);r(x+1,65,3,26,light);r(x-2,64,13,4,shade)
 }
 for(let i=0;i<19;i++){
  r(97-i*3,45+i,6+i*6,1,light)
  if(i>=3)r(106-i*3,45+i,6*i-12,1,shade)
 }
 r(43,63,114,2,light)
 for(const [x,kind] of [[40,'nell'],[96,'ned']]){
  c.save();c.translate(x,54);c.scale(2,2)
  if(kind==='nell')for(let i=0;i<24;i++)r(6-Math.floor(i/5),5+i,20+2*Math.floor(i/5),1,light)
  person(c,kind,0)
  if(kind==='nell'){
   for(let i=0;i<10;i++)r(10-Math.floor(i/2),19+i,12+2*Math.floor(i/2),1,light)
   for(const a of [12,16,20])r(a,23,1,5,stone)
   for(const a of [12,15,18]){r(a-1,21,3,3,shade);r(a,21,2,2,stone)}
  }else{
   r(12,17,8,3,light);r(13,17,2,2,dark);r(17,17,2,2,dark)
  }
  c.restore()
 }
 // Develop the entire scene together, preserving the actors' familiar silhouettes.
 const frame=c.getImageData(0,0,200,110),d=frame.data
 for(let i=0;i<d.length;i+=4){
  const v=Math.round((d[i]*.32+d[i+1]*.53+d[i+2]*.15)/22)*21
  d[i]=27+v;d[i+1]=15+v*.93;d[i+2]=25+v*.69
 }
 c.putImageData(frame,0,0)
 for(const x of [0,197])r(x,0,3,110,ivory)
 for(const y of [0,107])r(0,y,200,3,ivory)
 return c.canvas
}

export function hotelPhoto(c,x,y,width){
 photo??=photograph()
 c.save();c.imageSmoothingEnabled=false
 c.drawImage(photo,x,y,width,Math.round(width*.55))
 c.restore()
}
