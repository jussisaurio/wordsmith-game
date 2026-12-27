import {token} from './gramophone-art.js'
import {pixelSprite} from './pixel-sprite.js'
import {hotelPhoto} from './hotel-photo.js'

// The same hotel plan, reflected about the street.
export function hotel(c,t=0,west=true){
 const ink='#20182c',wood='#56303a',oak='#884539',tan='#ce7945',brass='#dc9647',gold='#ffd57a',ivory='#fff1cb'
 const [dark,mid,bright,trim]=west?['#592039','#8f3046','#c2474a','#f57860']:['#153243','#195061','#21717b','#54afab']
 function r(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/(b+.2)**2))
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 function heart(x,y,color){
  r(x-4,y,3,2,color);r(x+1,y,3,2,color)
  for(let i=0;i<5;i++)r(x-5+i,y+1+i,10-i*2,1,color)
 }
 function panel(x,y,w,h,...colors){
  colors.forEach((color,i)=>r(x+i,y+i,w-2*i,h-2*i,color))
 }
 c.save()
 if(!west){c.translate(480,0);c.scale(-1,1)}
 r(0,0,480,320,ink)
 r(0,6,480,90,mid)
 for(let x=0;x<480;x+=24){
  r(x,7,3,90,dark);r(x+3,7,1,90,bright)
  for(let y=14;y<90;y+=22){
   heart(x+14,y,bright);r(x+13,y+10,2,3,dark)
  }
 }
 for(const y of [0,86,120]){
  r(0,y,480,8,wood);r(0,y+1,480,2,brass);r(0,y+6,480,2,ink)
 }
 for(let x=0;x<480;x+=32)panel(x,94,32,26,wood,oak,wood)
 // Parquet and a carpet with seams at the walkable cell boundaries.
 for(let j=4;j<=8;j++)for(let i=1;i<=13;i++){
  const x=i*32,y=j*32,carpet=i>=3&&i<=11&&j>=5&&j<=7
  r(x,y,32,32,carpet?dark:wood)
  if(carpet){
   r(x+1,y+1,31,31,mid);r(x+1,y+1,31,1,bright)
   for(const u of [3,27])for(const v of [3,27])r(x+u,y+v,2,2,bright)
  }else for(let k=0;k<4;k++){
   const h=(i+j)%2,d=k*8+1
   r(x+(h?1:d),y+(h?d:1),h?31:7,h?7:31,['#985645','#a25e47','#a96448'][(i+j+k)%3])
   r(x+(h?1:d),y+(h?d:1),h?30:1,h?1:30,'#bf7954')
  }
 }
 for(const d of [0,3]){
  const col=d?brass:dark
  for(const x of [96+d,382-d])r(x,160,2,96,col)
  for(const y of [160+d,254-d])r(96,y,288,2,col)
 }
 for(let y=164;y<256;y+=6)for(const x of [90,384])r(x,y,6,2,brass)
 // Side walls and open, sunlit threshold.
 for(const [x,y,w,h] of [[0,0,32,288],[448,0,32,160],[448,192,32,96],[0,288,480,32]]){
  panel(x,y,w,h,ink,wood,oak,wood)
  for(let i=0;i<w;i+=32)for(let j=0;j<h;j+=32)
   panel(x+i+5,y+j+5,22,22,oak,ink,dark)
 }
 r(448,160,32,32,brass);r(452,160,28,32,gold);r(464,160,16,32,ivory)
 for(let y=160;y<192;y++)r(410-Math.floor((y-160)*.6),y,58,1,'#ffde7844')
 for(const y of [151,192])panel(445,y,35,9,ink,brass,oak)
 for(let x=32;x<448;x+=32)heart(x+16,300,brass)
 // Twin sconces flank the portrait.
 for(const x of west?[76]:[76,212]){
  oval(x,60,7,9,ink);oval(x,59,5,7,brass)
  r(x-2,41,5,19,ink);r(x-1,41,2,18,gold)
  for(let i=0;i<16;i++){
   const a=6+(i>>2)
   r(x-a-1,27+i,2*a+3,1,wood);r(x-a,27+i,2*a+1,1,i<3?gold:ivory)
  }
  r(x-11,43,23,2,brass)
  const glow=c.createRadialGradient(x,36,0,x,36,38)
  glow.addColorStop(0,'#ffdd7977');glow.addColorStop(1,'#ffdd7900')
  r(x-38,0,76,74,glow)
 }
 panel(92,14,104,66,ink,oak,brass,gold,oak,ink,wood)
 {
  // The room is mirrored, but the original photograph isn't.
  c.save()
  if(!west){c.translate(480,0);c.scale(-1,1)}
  hotelPhoto(c,west?96:288,21,96)
  c.restore()
 }
 if(west){
  // Fitted back bar with amber glass shelves and a brass beer engine.
  panel(233,9,208,91,ink,oak,brass,wood,oak,ink)
  for(const x of [241,306,371]){
   panel(x,17,62,70,wood,tan,wood,'#442034')
   for(let i=0;i<50;i+=5)r(x+5+i,20,2,64,'#582a34')
   for(const y of [44,70]){
    for(let i=0;i<5;i++){
     const a=x+7+10*i,h=9+(i*5+x+y)%6
     const color=['#329073','#af4351','#ad6439','#527c95'][(x+y+i)%4]
     r(a+2,y-h-5,4,7,ink);r(a+3,y-h-4,2,6,color)
     r(a+2,y-h-6,4,2,brass)
     r(a,y-h,8,h,ink);r(a+1,y-h+1,6,h-2,color)
     r(a+2,y-h+2,1,4,'#ffecaf')
     r(a+1,y-7,6,4,i%2?brass:ivory)
    }
    panel(x+2,y,58,4,wood,brass)
   }
  }
  for(const x of [236,301,366,431]){
   r(x,16,5,74,oak);r(x,16,1,74,brass)
   for(const y of [17,75])panel(x-2,y,9,6,ink,tan,brass)
  }
  panel(229,86,216,42,ink,wood,tan,oak)
  for(let x=234;x<438;x+=41)panel(x,106,38,19,wood,brass,oak,wood)
  panel(227,93,220,13,ink,brass,tan,oak)
  r(230,96,214,3,'#ce8653');r(230,103,214,1,gold)
  for(const x of [399,415]){
   panel(x,78,6,17,ink,brass)
   r(x-5,79,9,4,brass);r(x-5,82,3,4,gold)
   r(x+2,71,2,9,brass)
   oval(x+2,70,3,5,ink);oval(x+2,70,2,4,ivory)
  }
 }else{
  // Tall casement and drawn-back curtains.
  panel(322,9,104,89,ink,oak,brass,wood,'#598396')
  r(327,26,94,58,'#85bbbc');r(327,44,94,39,'#ffdc9b')
  for(let x=327;x<409;x+=13)r(x,58-(x%9),13,32,'#99575a')
  for(const x of [347,373,399])r(x,12,4,81,wood)
  r(325,39,98,4,wood);r(325,68,98,4,wood)
  for(let y=9;y<97;y++){
   const w=y<61?10+Math.round(28*((61-y)/52)**2):10+Math.floor((y-61)/4)
   for(const x of [315,433-w]){
    r(x,y,w,1,dark);r(x+2,y,w-4,1,bright);r(x+4,y,2,1,trim)
    if(y>=59&&y<63)r(x-2,y,w+4,1,gold)
   }
  }
  panel(314,95,119,6,ink,tan)
 }
 if(west){
  // A candlelit table for two with a woven runner.
  for(const x of [76,154]){
   panel(x,81,30,46,ink,tan,wood,oak,dark)
   heart(x+15,86,brass)
  }
  panel(60,98,177,29,ink,wood,brass)
  r(61,99,175,14,ivory)
  for(let x=62;x<235;x+=8){
   r(x,113,5,12,'#e4b481');r(x,113,2,11,ivory)
  }
  r(63,101,161,9,dark);r(63,102,161,7,bright)
  for(let x=66;x<223;x+=8){
   r(x,105,5,1,brass);r(x+1,104,3,3,brass);r(x+2,105,1,1,ivory)
  }
  oval(144,105,10,2,oak);r(142,94,5,11,brass);r(135,95,19,3,brass)
  for(const x of [136,152]){
   r(x-2,85,5,10,wood);r(x-1,86,3,9,ivory)
   oval(x,82,2,3,brass);oval(x,82+Math.round(Math.sin(x+t*6)),1,2,ivory)
  }
 }else{
  // Brass bedstead, two pillows and a quilt.
  panel(49,82,164,45,ink,tan,wood,oak)
  panel(53,91,156,34,ink,ivory,'#d8b8a2')
  for(const x of [59,136])panel(x,86,67,18,wood,'#cd957a',ivory)
  r(53,101,156,20,dark);r(53,102,156,15,bright)
  for(let x=55;x<209;x+=14)heart(x+7,107,trim)
  for(const x of [49,213]){
   r(x-3,79,7,49,ink);r(x-2,80,5,46,brass);r(x-1,80,2,44,gold)
   oval(x,78,5,5,ink);oval(x,77,4,4,brass);oval(x-1,76,2,2,gold)
  }
  r(50,119,164,3,brass)
 }
 if(!west){
  // Freestanding bentwood coat rack by the street door.
  const peg=432
  oval(peg,122,18,4,ink)
  panel(peg-4,47,9,73,ink,oak,tan)
  for(const d of [-1,1]){
   for(let i=0;i<14;i++){
    const x=peg+d*i
    r(x-1,109+i,4,4,ink);r(x,109+i,2,2,tan)
    r(x-1,54-Math.floor(i*i/22),4,4,ink);r(x,54-Math.floor(i*i/22),2,2,brass)
   }
   oval(peg+d*14,45,3,4,ink);oval(peg+d*14,44,2,3,gold)
  }
  for(const y of [55,101,108])panel(peg-6,y,13,5,ink,brass)
  oval(peg,44,5,6,ink);oval(peg,43,4,5,brass);oval(peg-1,41,2,2,ivory)
  panel(279,105,50,22,ink,wood,oak)
  panel(284,114,40,10,wood,tan,oak)
  r(300,117,8,3,wood);r(301,117,6,2,gold)
  panel(276,98,56,15,ink,tan,wood)
 }
 c.restore()
}

const press=pixelSprite(c=>token(c,'TROUSER PRESS'))
// Nell carries the whole tray over to the back bar before passing down the press.
export function clearBar(c,stocked,elapsed,drawNell){
 const u=stocked?0:elapsed
 const step=(a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)))
 const approach=step(0,.35),lift=step(.35,.55),carry=step(.55,1),returning=step(1,1.52)
 const x=216+Math.round(87*carry),y=68-Math.round(8*lift)+Math.round(36*carry*carry)
 const handoff=step(1.52,1.94)
 if(handoff<1){
  const scale=1.25*(1-handoff)
  c.save()
  c.translate(216-Math.round(16*scale+34*handoff),106-Math.round(31*scale)+Math.round(32*handoff))
  c.scale(scale,scale);press(c);c.restore()
 }
 const reach=approach-returning
 // Hop up, shuffle along the counter with a high tray, then hop back down.
 const bounce=Math.sin(Math.PI*reach)
 const dy=Math.round(-(53+8*carry)*reach-19*bounce)
 drawNell(Math.round((x-28-144)*reach),dy,reach===1?{trayY:y-144-dy}:undefined)
 const ink='#20182c',light='#fff9dc'
 function r(a,b,w,h,color){c.fillStyle=color;c.fillRect(x+a,y+b,w,h)}
 r(-20,-3,40,4,ink);r(-19,-2,38,2,'#efb34d');r(-18,-2,36,1,light)
 for(const a of [-12,0,12]){
  r(a-1,-11,3,8,ink);r(a,-10,1,6,light)
  r(a-4,-5,9,2,ink);r(a-3,-4,7,1,light)
  r(a-5,-18,11,7,ink);r(a-4,-17,9,5,'#87b6c4')
  r(a-4,-17,9,1,light);r(a-3,-16,2,4,light)
  r(a-3,-12,7,2,ink);r(a-2,-12,5,1,light)
 }
}
