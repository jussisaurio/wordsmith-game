import {pixelGrid} from './pixel-grid.js'
import {districts} from './venice-streets.js'
import {tools} from './works-art.js'
import {canalHouse,guardian} from './venice-houses.js'

// The west café sits on its own tongue of paving. Leave the north side
// of Lina's chair free and a second path around the captain on the pier.

const ink='#201932',plum='#53344a',wood='#874139',copper='#c66d44',honey='#f3b35f',
 cream='#ffedb9',blue='#29465b',sea='#2b827d',mint='#85d7b1',shade='#23163f50'
const layers=new Map()
function terrace(c,quay){
 const {r,line,oval}=tools(c)
 const pieces=quay?districts.quay:districts.bridge
 function band(x,y,w,colors){
  colors.forEach((color,i)=>r(x,y+i,w,1,color))
 }
 // Give submerged edges vertical masonry and a broken reflection.
 for(const [kind,i,j,w=1] of pieces){
  if(kind!=='canal')continue
  for(let u=i;u<i+w;u++){
   if(pieces.some(([k,a,b,s=1,h=1])=>k==='canal'&&a<=u&&u<a+s&&b+h===j))continue
   const x=u*32,y=j*32
   if(j===4){
    // These are openings onto the back channel, not retaining walls.
    r(x,y-3,32,12,'#1d4b68')
    for(let k=0;k<8;k++)r(x+3+k*3,y-3+k%5*2,4,1,k%2?sea:blue)
    band(x,y+29,32,[cream,honey,wood])
    continue
   }
   band(x,y-2,32,[cream,'#df9b71',plum,ink,blue,blue,blue,'#315a70',ink,sea])
   for(let a=0;a<32;a+=16){
    r(x+a,y,1,6,ink);r(x+a+1,y+2,1,4,'#688797')
    r(x+a+3,y+8,9,1,mint);r(x+a+1,y+10,5,1,sea)
   }
  }
 }
 // Recessed steps in the stone approach to the southern footbridge.
 for(let i=0;i<6;i++){
  const y=284+i*6
  band(224,y,32,[cream,quay?'#d88b64':'#8fa2af',quay?'#ba6958':'#75879a',plum,ink,blue])
  for(const x of [224,253])r(x,y,3,6,wood)
 }
 // Inlaid street borders leave the paving joints legible.
 for(const y of [162,188])for(let x=0;x<(quay?288:256);x+=8){
  r(x,y,8,2,shade);r(x+1,y,6,1,'#ffdea592')
 }
 if(quay){
  // Wide planked apron, with a shorter finger pier below the gangway.
  for(let i=9;i<=13;i++)for(let j=4;j<=(i<12?6:5);j++){
   const x=i*32,y=j*32
   for(let a=0;a<32;a+=8){
    const u=x+a
    r(u,y+1,8,31,plum);r(u+1,y+1,7,31,(i+j+a/8)%3?'#ac6451':'#bc7555')
    r(u+1,y+1,1,30,'#de9465')
    r(u+4,y+3+(u+j)%10,1,11,shade)
    for(const b of [3,28]){r(u+3,y+b,2,2,plum);r(u+3,y+b,1,1,honey)}
   }
   if(j===5)for(const y of [162,188])band(x,y,32,[wood,honey,plum])
  }
  // Canal-side coffee kiosk. Copper urn, cups, pastry shelves, canvas valance.
  r(32,196,32,59,ink);r(34,199,28,54,wood);r(36,201,24,38,plum)
  for(const y of [215,225,235])band(35,y,26,[honey,copper,ink])
  for(const x of [38,46,54]){
   oval(x+1,223,3,1,copper);r(x,221,4,2,honey)
   r(x,211,4,4,cream);r(x+4,212,1,2,honey)
  }
  for(const a of [0,1,2])r(33+a,238+a,30-2*a,16-2*a,[ink,copper,wood][a])
  for(let x=37;x<=59;x+=4)r(x,242,1,9,copper)
  band(31,235,34,[cream,honey,wood,ink])
  for(const x of [48,55]){r(x,231,4,4,cream);r(x+4,232,1,2,honey)}
  oval(39,229,5,6,ink);oval(39,229,4,5,copper);r(37,226,2,7,honey)
  band(35,223,9,[ink,honey]);r(38,221,3,2,honey)
  for(let i=0;i<6;i++){
   const x=30+i*6,col=i%2?'#e05b4f':cream
   oval(x+3,207,3,4,ink);oval(x+3,207,3,3,col)
   r(x,195,6,12,col);r(x,202,6,4,shade)
  }
  band(29,193,38,[ink,honey,wood])
 }else{
  // Return the east arcade to the water. This bank has no street exit.
  for(let y=128;y<232;y+=8){
   r(454,y,22,8,ink);r(455,y,20,7,'#704878')
   r(455,y,11,7,'#ad687f');r(455,y,2,7,'#f5a676')
   r(455,y,17,1,'#e78e80')
  }
  for(const y of [128,138,210,226])band(450,y,30,[ink,cream,honey,wood,ink])
  for(let j=0;j<64;j++){
   const x=464+Math.round(7*Math.sin(j/5))
   r(x-3,144+j,7,1,plum);r(x-2,144+j,5,1,sea);r(x-1,144+j,2,1,mint)
   if(j%8===0)oval(x,144+j,2,2,honey)
  }
  // The garden is a row of living fans rooted in a marble trough.
  r(288,240,96,16,ink);r(290,242,92,12,plum)
  for(let i=0;i<3;i++){
   const x=304+i*32
   for(const [w,col] of [[5,ink],[3,i===1?'#e46572':sea],[1,i===1?'#ffbf81':mint]]){
    const d=w>>1
    for(let k=-2;k<=2;k++){
     const u=x+k*5,v=227+Math.abs(k)*4
     line(x-d,246-d,u-d,v-d,w,col)
     if(k)line(u-d,v-d,u-d,v-5-d,w,col)
     line(u-d,v+2-d,u+3*Math.sign(k)-d,v-1-d,w,col)
    }
   }
   for(let j=0;j<5;j++)oval(x-10+5*j,226+Math.abs(j-2)*3,1,1,cream)
  }
  for(let i=0;i<31;i++){
   const x=290+i*3,y=247-i%4
   line(x,y,x+1,y-3,2,sea);r(x,y-4,2,2,i%3?mint:'#ff9980')
  }
  band(288,248,96,[cream,'#e1ac90',plum,blue,blue,ink])
  for(let i=0;i<6;i++)r(288+i*16,249,1,4,ink)
 }
 canalHouse(c,quay)
 if(!quay)guardian(c)
}
export function canalArt(c,room,t){
 if(room!=='quay'&&room!=='bridge')return
 if(!layers.has(room)){
  const layer=new OffscreenCanvas(480,320)
  terrace(pixelGrid(layer),room==='quay')
  layers.set(room,layer)
 }
 const {r}=tools(c)
 for(const [kind,i,j,w=1,h=1] of room==='quay'?districts.quay:districts.bridge){
  if(kind!=='canal')continue
  for(let a=0;a<w*h*4;a++){
   const x=32*i+7+a*23%(32*w-15),y=32*j+13+a*17%(32*h-18)
   r(x+Math.sin(t*2+a)*3,y,3+a%5,1,a%3?'#59dacf77':'#fbd99199')
  }
 }
 c.drawImage(layers.get(room),0,0)
}
