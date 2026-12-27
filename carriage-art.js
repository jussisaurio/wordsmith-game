const ink='#20182e',shadow='#432334',oak='#793637',cedar='#ac5337',copper='#d87740',
 brass='#ed9b47',gold='#ffd276',ivory='#fff6ca',wine='#76203c',red='#bc3940',
 blue='#304777',steel='#5077a0',ice='#86bfda',silver='#bdf7ff',night='#182147'

export function carriage(c,t=0,noon=false){
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function frame(x,y,w,h,color,lip=copper){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,color)
  r(x+1,y+1,w-2,1,lip);r(x+1,y+1,1,h-2,lip)
  r(x+1,y+h-3,w-2,2,'#24132d66')
 }
 function disc(x,y,a,color){
  for(let i=-a;i<=a;i++){
   const k=Math.round(Math.sqrt(a*a-i*i))
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 function lamp(x){
  frame(x-4,17,9,65,shadow)
  frame(x-7,37,15,19,brass,gold)
  r(x-4,39,9,14,ivory)
  for(const y of [34,54])frame(x-9,y,19,5,oak,gold)
  disc(x,61,3,brass)
  const a=43+Math.round(Math.sin(t*3+x))
  const g=c.createRadialGradient(x,46,0,x,46,a)
  g.addColorStop(0,'#ffb541a0');g.addColorStop(1,'#ffb54100')
  r(x-a,46-a,a*2,a*2,g)
 }
 function windowBay(x){
  frame(x-38,15,77,74,cedar,brass)
  frame(x-35,19,71,65,ink)
  const sky=c.createLinearGradient(0,22,0,73)
  sky.addColorStop(0,blue);sky.addColorStop(1,silver)
  r(x-32,22,65,58,sky)
  if(x===416)disc(423,44,16,'#f3ffff')
  for(let i=-32;i<32;i+=16){
   const y=54+(x+i)*7%13
   r(x+i,y,16,80-y,steel)
   for(let j=0;j<7;j++)r(x+i+j,y-j,16-2*j,1,steel)
   r(x+i+4,y-8,3,8,steel);r(x+i+4,y+3,2,4,ice)
  }
  for(let i=-32;i<33;i+=8)r(x+i,67,1,13,night)
  for(const y of [67,75]){r(x-32,y,65,3,night);r(x-32,y,65,1,ice)}
  if(x===240){
   frame(x-4,58,9,24,night,steel)
   for(const [a,color] of [[21,night],[19,steel],[18,night],[16,silver]])disc(x,48,a,color)
   for(let i=0;i<12;i++)r(x+13*Math.cos(i*Math.PI/6)-1,47+13*Math.sin(i*Math.PI/6),2,2,blue)
   r(x-1,40,3,9,night)
   for(let i=0;i<=12;i++)r(x-1-(noon?0:i*.5),47-i*(noon?1:.866),2,2,wine)
   disc(x,48,2,night)
  }
  for(const sign of [-1,1]){
   for(let i=0;i<58;i++){
    const w=4+Math.floor(Math.abs(34-i)/3)
    r(x+(sign<0?-33:34-w),22+i,w,1,wine)
    r(x+sign*(34-w)-1,22+i,3,1,red)
   }
   r(x+sign*31-4,55,9,3,brass)
  }
  frame(x-37,18,75,6,oak,gold)
  frame(x-39,79,79,7,oak,brass)
 }
 function seat(x){
  frame(x-36,75,73,48,wine,red)
  for(let i=-30;i<=30;i+=15){
   frame(x+i-7,73,15,32,red,'#f67354')
   r(x+i-5,79,10,19,'#cf4341')
   disc(x+i,90,2,wine);r(x+i,89,1,1,brass)
  }
  for(const i of [-20,20]){
   r(x+i-10,74,21,9,ivory)
   for(let j=-10;j<=10;j+=4)r(x+i+j,82,2,2,gold)
  }
  frame(x-36,102,73,15,red,'#fc7b54')
  r(x-32,112,65,2,wine);r(x,104,1,10,wine)
  for(const i of [-36,36]){
   frame(x+i-4,96,10,29,oak,brass)
   frame(x+i-5,95,12,8,cedar,gold)
  }
 }
 c.save()
 r(0,0,480,320,shadow)
 for(let x=0;x<480;x+=16)frame(x,0,16,128,oak,cedar)
 for(const x of [64,152,240,328,416])windowBay(x)
 for(const x of [20,108,196,284,372,460])lamp(x)
 frame(0,0,480,17,oak,brass)
 for(let x=0;x<480;x+=24)frame(x+1,2,22,10,shadow,cedar)
 r(0,14,480,2,brass)
 frame(0,120,480,8,shadow)
 // Galley with copper pans, a tiled splashback and a cast iron range.
 for(let y=72;y<99;y+=8)for(let x=27;x<285;x+=12){
  r(x,y,12,8,'#67898a');r(x,y,11,7,'#c2d7bf')
 }
 frame(30,68,124,5,oak,gold)
 for(const x of [47,71,95,119,143]){
  r(x-2,70,4,12,ink);r(x-1,70,2,10,brass)
  disc(x,84,8,ink);disc(x,84,7,copper);disc(x,84,5,oak)
  r(x-4,79,6,1,gold)
 }
 frame(23,100,266,26,oak)
 for(let x=25;x<285;x+=44){
  frame(x,108,42,16,cedar,brass);r(x+16,112,10,3,shadow);r(x+16,112,10,1,gold)
 }
 frame(21,94,270,14,'#dcac75',ivory)
 frame(38,94,100,31,'#444154',ice)
 for(const x of [47,95]){
  frame(x-4,106,42,16,ink,steel)
  for(let j=0;j<4;j++)disc(x+4+j*9,114,3,copper)
  frame(x,94,34,8,ink,steel)
 }
 // Butcher block beside the range.
 frame(216,94,49,15,cedar,gold)
 r(219,96,43,9,'#e7b079')
 for(let i=0;i<6;i++)r(222+i*6,97+i%3*2,4,1,'#c78150')
 r(265,98,8,6,oak);r(265,98,7,3,brass)
 // White linen and a garnet runner on the dining table.
 for(const x of [328,416])seat(x)
 for(const x of [338,398])frame(x,105,6,22,oak,brass)
 frame(328,91,81,28,'#e1ba91',ivory)
 r(330,93,77,15,ivory)
 for(const x of [335,393]){
  r(x,92,9,26,wine);r(x,92,9,16,red);r(x+2,92,1,26,gold)
 }
 // Wool carpet with a brass-edged aisle, flush with the door thresholds.
 for(let y=128;y<288;y+=32)for(let x=32;x<448;x+=32){
  r(x,y,32,32,'#153540')
  r(x+1,y+1,31,31,'#904047')
  r(x+1,y+1,30,1,'#fff6ca29');r(x+1,y+1,1,30,'#fff6ca29')
  for(let i=0;i<14;i++)r(x+3+(i*7+x)%25,y+3+(i*13+y)%26,2,1,'#fff6ca15')
  for(const a of [2,29])for(const b of [2,29])r(x+a,y+b,2,2,'#ffd27670')
 }
 for(const y of [155,194,280]){
  r(32,y,416,4,shadow);r(32,y+1,416,1,brass)
 }
 r(32,128,416,8,'#20182e50')
 for(const x of [0,448])for(let y=128;y<288;y+=32){
  if(y===160&&x===0){
   for(let i=0;i<32;i+=8)frame(x+i,y,8,32,steel,ice)
  }else{
   frame(x,y,32,32,oak);frame(x+5,y+4,22,24,shadow,cedar)
   frame(x+9,y+8,14,16,oak)
  }
 }
 frame(0,288,480,32,oak)
 for(let x=0;x<480;x+=48)frame(x+2,293,44,21,shadow,cedar)
 frame(0,287,480,6,cedar,brass)
 c.restore()
}
