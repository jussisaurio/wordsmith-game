import {pixelGrid} from './pixel-grid.js'
import {tools} from './works-art.js'

// The promenade narrows at the water's edge. Both racks use the full
// return surfaces of the luggage and emergency equipment respectively.

const ink='#201934',navy='#253658',sea='#246683',teal='#23868c',ice='#a5ede0',
 burgundy='#712841',red='#c73c3d',coral='#f9774c',oak='#834034',copper='#b76036',
 amber='#f39b45',gold='#ffd979',cream='#fff4bf',sand='#e9b474',shade='#33163850'
const rim=x=>Math.round(160+133*Math.sqrt(Math.max(0,1-Math.abs((x-240)/226)**2.5)))
const windows=[100,140,180,220,260,300,340,380]

function ship(c){
 const {r,line,oval,glow}=tools(c)
 let seed=381
 const roll=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
 function band(x,y,w,colors){colors.forEach((color,i)=>r(x,y+i,w,1,color))}
 function ring(x,y,radii){for(const [a,color] of radii)oval(x,y,a,a,color)}

 // A slice of the sea overhead, and the reflections of the neighbouring quays below.
 for(const [y,color] of [[0,sea],[14,teal],[28,'#46afa2'],[34,navy],[113,teal],[152,sea],[215,'#194966'],[264,'#153458']])
  r(0,y,480,320-y,color)
 for(let i=0;i<850;i++)r(roll(480),roll(320),3+roll(20),1+roll(2),roll(3)?'#9df9e93b':'#10183344')
 for(let x=0;x<480;x+=6){
  const y=79+roll(23)
  r(x,y,6,114-y,sea);r(x+1,y-7,1,7,sea)
  if(roll(2))r(x+2,y+5,2,4,amber)
 }
 for(let x=0;x<480;x+=4)r(x,32+2*Math.sin(x/11),4,1,ice)
 for(let x=14;x<=466;x++){
  const y=rim(x)
  r(x,127,1,y-95,ink)
  band(x,y,1,[ink,cream,gold,amber,copper,burgundy,ink,navy,navy,navy])
  band(x,y+24,1,[burgundy,red,red,burgundy,ink,ink,teal,ice])
 }
 for(let x=48;x<=432;x+=32)ring(x,rim(x)+16,[[5,copper],[4,gold],[3,navy],[2,sea]])

 // Stagger the seams while preserving the oak perimeter around each row.
 for(let y=128;y<294;y+=8){
  for(let x=10-roll(84);x<466;){
   const w=60+roll(52)
   const wood=['#c87a48','#ca7949','#d48750','#cf804b'][roll(4)]
   for(let i=0;i<w;i++){
    const u=x+i,h=Math.min(8,rim(u)-y)
    if(u<17||u>463||h<=0)continue
    r(u,y,1,h,i===0?'#ab583d':wood)
    r(u,y,1,1,'#ac593c')
    if(h>1)r(u,y+1,1,1,'#ec9c5e')
   }
   for(let i=0;i<9;i++){
    const u=x+roll(w),v=y+2+roll(6)
    if(u>18&&u<453&&v<rim(u+9)&&v<rim(u))r(u,v,1+roll(8),1,i%2?'#8f402933':'#ffce7540')
   }
   x+=w
  }
 }
 for(let x=32;x<448;x+=32)for(let y=160;y<286;y+=32){
  if(y+3>=rim(x))continue
  for(const d of [-3,2]){
   r(x+d,y-2,2,2,oak);r(x+d,y-2,1,1,gold)
  }
 }

 // Twin funnels and a continuous glazed observation saloon.
 for(const x of [193,287]){
  r(x-22,10,44,52,ink)
  for(const [u,w,color] of [[-19,38,burgundy],[-18,31,red],[-15,5,coral],[-13,2,amber]]){
   r(x+u,14,w,39,color)
   r(x+u,26,w,10,color===burgundy?copper:color===red?sand:cream)
  }
  r(x-25,7,50,9,ink);r(x-22,9,44,3,navy);r(x-19,9,9,2,sea)
  band(x-22,46,44,[ink,amber,copper,ink])
 }
 for(const x of [90,390]){
  line(x,17,240,64,1,ink);line(x,17,x<240?25:455,118,1,ink)
  r(x-2,14,5,95,ink);r(x,14,2,90,amber)
  ring(x,13,[[4,ink],[3,amber],[1,cream]])
  for(let j=0;j<29;j++)r(x+2+j,19+Math.sin(j*.3)*2,1,14-Math.floor(j*.45),j<9?cream:red)
 }
 for(const [x,y,w,h] of [[118,51,244,34],[66,79,348,50]]){
  r(x,y,w,h,ink);r(x+2,y+2,w-4,h-4,sand);r(x+8,y+3,w-16,h-9,cream)
  band(x-5,y-3,w+10,[ink,cream,coral,red,red,burgundy,ink,copper])
  band(x+1,y+h-6,w-2,[amber,copper,red,burgundy,ink,ink])
 }
 for(let x=129;x<352;x+=19){
  r(x,59,13,16,ink);r(x+1,61,11,13,navy);r(x+2,61,8,10,sea)
  r(x+2,61,2,9,ice);line(x+5,68,x+9,64,1,teal)
 }
 for(const x of windows){
  ring(x,103,[[16,ink],[15,copper],[14,gold],[12,ink],[11,navy]])
  r(x-8,96,3,4,sea);r(x-6,95,4,2,sea)
 }
 for(const x of [77,403])for(let y=88;y<121;y+=7)r(x,y,2,2,copper)

 // Outward-facing ventilators.
 for(const d of [-1,1]){
  const x=240+194*d
  r(x-11,93,23,37,ink);r(x-9,93,19,34,burgundy);r(x-7,93,12,34,red);r(x-5,93,3,34,coral)
  ring(x,94,[[18,ink],[16,burgundy],[15,red],[13,coral]])
  for(const [a,color] of [[11,ink],[10,cream],[8,burgundy],[6,ink]])oval(x+7*d,94,a,a+3,color)
  band(x-13,122,27,[ink,gold,copper,copper,ink])
 }
 for(const [x,w] of [[32,160],[288,96]]){
  r(x,131,w,32,shade);r(x,122,w,38,ink);r(x+2,125,w-4,29,'#479ba2')
  band(x,122,w,[ink,amber,copper,ink]);band(x,154,w,[ink,gold,amber,copper,oak,ink])
  for(let u=x+3;u<x+w;u+=8)r(u,157,2,1,gold)
 }
 // One strapped sea chest occupies the far end of the luggage rack.
 r(37,131,43,24,ink);r(38,133,41,20,navy)
 band(38,133,41,[sea,sea,sea,sea,sea,ink,ink])
 for(const x of [42,71]){
  r(x,131,4,24,ink);r(x+1,132,2,21,copper);r(x,138,4,3,sand)
 }
 r(55,139,7,5,ink);r(56,139,5,4,sand);r(58,140,1,2,oak)
 // Open polish tin beside the scouring pad.
 oval(149,149,10,3,shade)
 r(139,137,20,11,ink);oval(149,147,9,3,ink)
 r(141,138,16,9,red);oval(149,146,7,2,red)
 band(141,142,16,[gold,cream,gold])
 oval(149,137,9,4,ink);oval(149,137,8,3,ice);oval(149,137,6,2,navy)
 r(145,136,4,1,cream)
 for(const x of [301,371]){
  ring(x,141,[[11,ink],[10,cream]])
  for(const d of [-1,1]){r(x-3,139+8*d,7,5,red);r(x-2+8*d,138,5,7,red)}
  ring(x,141,[[6,ink],[5,'#479ba2']])
 }

 // Spare mooring lines wound around the end bitts.
 for(const x of [49,431]){
  oval(x,218,15,4,shade)
  for(const y of [216,212,208]){
   oval(x,y,14,6,ink);oval(x,y,13,5,copper);oval(x,y-1,12,4,gold)
   for(let j=-10;j<=10;j+=4)line(x+j,y+1,x+j-1,y+4,1,oak)
  }
  oval(x,207,8,3,ink)
  r(x-5,194,11,14,ink);r(x-3,194,4,12,navy)
  oval(x,194,8,4,ink);oval(x,193,6,2,sea);r(x-4,192,6,1,ice)
 }
 // A split oar held together with clamps on the port repair bench.
 for(const x of [67,119]){
  r(x,214,6,10,ink);r(x+1,215,3,7,copper)
 }
 r(64,195,64,23,ink);r(66,197,60,17,teal)
 band(65,213,62,[ink,gold,copper,oak])
 for(const x of [67,124])r(x,215,2,1,cream)
 r(68,203,30,4,ink);r(68,204,29,2,gold)
 r(69,199,17,12,ink);r(70,200,15,10,amber);r(70,201,15,2,cream)
 line(77,200,74,205,1,oak);line(74,205,77,205,1,oak);line(77,206,75,209,1,oak)
 for(const x of [71,81]){
  r(x,198,3,14,ink);r(x+1,198,1,13,ice);r(x-1,211,5,2,navy)
 }
 {
  const x=356
  r(x,207,56,15,shade)
  for(const u of [x+2,x+48]){
   r(u,193,6,28,ink);r(u+1,195,3,24,copper)
   ring(u+2,193,[[4,ink],[3,amber],[1,cream]])
  }
  for(const y of [195,201,209,214])band(x,y,56,[ink,gold,copper,oak,ink])
 }
 // Railings follow the hull, broken only at the gangplank.
 for(const d of [-1,1]){
  for(let i=20;i<=226;i++){
   const x=240+d*i
   r(x,rim(x)-6,1,6,shade)
  }
  for(let i=21;i<226;i+=12){
   const x=240+d*i,y=rim(x)
   r(x-2,y-22,4,23,ink);r(x-1,y-21,1,19,amber)
  }
  for(let i=20;i<226;i++){
   const x=240+d*i,y=rim(x)
   for(const [offset,colors] of [[22,[ink,gold,amber,oak,ink]],[11,[ink,sand,ink]]]){
    colors.forEach((color,j)=>line(x,y-offset+j,x+d,rim(x+d)-offset+j,1,color))
   }
  }
  const u=240+d*226
  line(u,108,u,161,4,ink);line(u+1,108,u+1,157,1,amber)
  line(u,107,u-d*27,107,4,ink);line(u,108,u-d*27,108,1,gold)
  for(const a of [9,18])r(u-a*d,111,2,16,ink)
  r(u-2,96,7,9,ink);r(u-1,97,5,7,amber);r(u,97,3,6,cream)
  band(u-4,94,11,[ink,gold,ink]);band(u-4,105,11,[ink,copper,ink])
  glow(u+1,100,29,'#ffb23980')
 }
 for(let y=288;y<320;y+=6)band(222,y,37,[ink,gold,copper,copper,copper,oak])
 for(const x of [220,260]){
  r(x-4,270,9,50,ink);r(x-2,273,5,47,oak);r(x-2,273,2,47,amber)
  ring(x,271,[[7,ink],[5,amber],[3,cream]])
  glow(x,271,26,'#ffb23963')
 }
 for(const x of [0,480])for(const y of [0,320])glow(x,y,126,'#21103166')
}

function shaft(c,t,v){
 const {r,oval,line}=tools(c)
 const steel='#7fa0ae',silver='#d5faff'
 // The shaft emerges through a flanged housing below the saloon.
 r(234,117,13,22,ink);r(236,117,9,22,steel);r(237,117,3,22,silver)
 for(const y of [119,124])r(234,y,13,2,navy)
 r(224,149,33,10,ink);r(226,151,29,6,copper)
 for(const x of [227,251])r(x,153,3,2,cream)
 for(const [a,col] of [[17,ink],[15,amber],[14,gold],[13,steel],[12,ink],[5,steel],[4,silver],[3,navy]])
  oval(240,141,a,a,col)
 if(v?.repaired){
  for(let i=0;i<8;i++){
   const a=t*1.6+i*Math.PI/4,x=240+9*Math.cos(a),y=141+9*Math.sin(a)
   oval(x,y,3,3,navy);oval(x,y,2,2,steel);r(x-1,y-1,2,2,silver)
  }
  line(239,140,239+3*Math.cos(t*3),140+3*Math.sin(t*3),2,gold)
 }else if(!v?.ring){
  for(const [x,y] of [[232,143],[236,149],[244,149],[248,144]]){
   oval(x,y,3,2,steel);r(x-3,y-2,7,2,ink);r(x-2,y,5,1,silver);r(x,y+1,2,1,navy)
  }
  for(const [x,y] of [[234,136],[245,135],[241,151],[247,140],[231,139]])r(x,y,2,2,steel)
  line(244,130,247,126,2,ink);line(247,126,251,128,2,ink)
 }
}

let layer
export function deckArt(c,t,v){
 if(!layer){
  layer=new OffscreenCanvas(480,320)
  ship(pixelGrid(layer))
 }
 c.drawImage(layer,0,0)
 const {r,oval}=tools(c)
 if(v?.reduced)t=0
 shaft(c,t,v)
 for(let i=0;i<56;i++){
  const x=i*67%480+3*Math.sin(t*2+i),y=293+i*19%27
  if(y>rim(x)+32&&y>rim(x+8)+32)r(x,y,3+i%6,1,'#94fce7ac')
 }
 for(const [i,x] of windows.entries()){
  if(i===2||i===5)continue
  const skin=[sand,'#c9794d','#ef9667'][i%3],hair=[burgundy,ink,cream][i%3]
  const u=x+Math.round(2*Math.sin(t+i)),y=103+Math.round(Math.sin(2*t+i))
  oval(x,110,7,3,i%2?teal:red)
  oval(u,y-1,7,7,hair);r(u-5,y-3,11,9,skin)
  if(i%2)r(u-8,y-5,16,2,gold)
  for(const j of [-3,2])r(u+j,y,2,(Math.floor(t*9)+i*4)%35?3:1,ink)
  r(u-1,y+4,3,1,burgundy)
  if(i===3||i===7)oval(x-8,106+2*Math.sin(6*t),2,3,skin)
 }
}
