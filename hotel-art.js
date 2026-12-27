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
 for(const x of west?[283]:[76,212]){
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
 c.save()
 if(west)c.translate(72,0)
 panel(92,14,104,66,ink,oak,brass,gold,oak,ink,wood)
 {
  // The room is mirrored, but the original photograph isn't.
  c.save()
  if(!west){c.translate(480,0);c.scale(-1,1)}
  hotelPhoto(c,west?96:288,21,96)
  c.restore()
 }
 c.restore()
 if(west){
  // Laundry alcove with tiled floor and a projecting timber partition.
  for(let y=128;y<192;y+=16)for(let x=32;x<128;x+=16){
   r(x,y,16,16,wood)
   r(x+1,y+1,15,15,((x+y)/16)%2?'#af9082':'#846c70')
   r(x+1,y+1,15,1,'#dec698')
   r(x+1,y+1,1,14,'#5b5255')
  }
  panel(32,191,96,3,wood,brass)
  panel(128,0,32,192,ink,wood,oak,wood)
  for(let y=4;y<186;y+=32)panel(132,y,24,24,oak,ink,wood)
  for(const x of [128,156])panel(x,0,4,188,ink,brass)
  panel(126,167,36,25,ink,wood,tan,oak)
  panel(130,170,28,12,wood,brass,oak)
  // Recessed wardrobe and a workbench beneath the shirts.
  c.save();c.translate(-166,0)
  c.beginPath();c.rect(198,0,96,96);c.clip()
  panel(197,9,103,87,ink,oak,brass,wood,ink)
  for(let x=202;x<295;x+=8)r(x,14,7,76,'#512b3c')
  panel(254,14,4,73,oak,tan)
  r(201,18,53,3,wood);r(201,18,53,1,gold)
  for(const [x,cloth,fold] of [[238,'#93b7c3','#567293'],[215,ivory,'#ce996e']]){
   // Hook, sloped shoulders, cuffs and a turned-down collar.
   r(x-1,16,4,1,gold);r(x-2,17,1,2,gold);r(x+2,17,1,5,gold)
   r(x,21,3,1,gold);r(x,22,1,3,gold)
   for(let j=0;j<5;j++)r(x-2*j,23+j,4*j+1,1,brass)
   r(x-10,28,21,32,ink)
   for(let d of [-1,1]){
    for(let j=0;j<14;j++){
     const a=x+d*(11+Math.floor(j/4))
     r(a-4,29+j,9,1,ink);r(a-3,30+j,7,1,fold)
    }
    r(x+d*14-3,41,7,2,cloth)
   }
   for(let j=0;j<4;j++)r(x-4-j*3,26+j,9+j*6,1,cloth)
   r(x-9,29,19,29,cloth);r(x-9,36,2,22,fold);r(x+8,35,2,23,fold)
   r(x-4,26,9,3,wood)
   for(let j=0;j<5;j++){
    r(x-6+j,26+j,3,3,fold);r(x+4-j,26+j,3,3,fold)
   }
   r(x,33,1,25,fold)
   for(let y=34;y<57;y+=5)r(x,y,1,2,wood)
  }
  for(const y of [42,68]){
   for(let i=0;i<3;i++){
    const x=261+(i%2)*2,h=y-7*(i+1)
    panel(x,h,29,7,wood,i===1?'#82a1a5':'#e3ac78')
    r(x+1,h+1,26,3,i===1?'#c5ded1':ivory)
    r(x+5,h+1,2,5,brass);r(x+25,h+3,4,1,wood)
   }
   panel(258,y,38,4,wood,brass)
  }
  // Woven hamper of loose linen.
  c.translate(-25,0)
  for(const [x,y] of [[241,74],[264,75],[252,71]]){
   oval(x,y,10,6,wood);oval(x,y,9,5,ivory)
  }
  for(let i=0;i<14;i++){
   const x=230+(i>>2),w=46-2*(i>>2)
   r(x,76+i,w,1,ink);r(x+1,76+i,w-2,1,oak)
   if(i%3!==2)for(let j=0;j<w-6;j+=7)r(x+1+j,76+i,5,1,i%3?tan:gold)
  }
  panel(229,75,48,4,wood,brass)
  r(241,72,12,11,ivory);r(244,75,2,8,'#ce996e');r(241,80,12,1,brass)
  c.restore()
  panel(32,92,96,36,ink,wood,oak)
  for(const x of [35,81]){
   panel(x,110,44,15,ink,tan,wood,oak)
   r(x+18,115,9,4,ink);r(x+19,115,7,2,gold)
  }
  panel(32,97,96,14,ink,tan,oak)
  r(34,99,92,4,'#c08959')
  r(34,108,92,1,brass)
  // Fitted back bar with amber glass shelves and a brass beer engine.
  panel(298,9,143,91,ink,oak,brass,wood,oak,ink)
  for(const x of [306,371]){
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
  for(const x of [301,366,431]){
   r(x,16,5,74,oak);r(x,16,1,74,brass)
   for(const y of [17,75])panel(x-2,y,9,6,ink,tan,brass)
  }
  panel(259,86,186,42,ink,wood,tan,oak)
  for(let x=263;x<435;x+=45)panel(x,106,42,19,wood,brass,oak,wood)
  panel(258,93,189,13,ink,brass,tan,oak)
  r(262,96,182,3,'#ce8653');r(262,103,182,1,gold)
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
  for(const x of [170,223]){
   panel(x,81,30,46,ink,tan,wood,oak,dark)
   heart(x+15,86,brass)
  }
  panel(160,98,100,29,ink,wood,brass)
  r(161,99,98,14,ivory)
  for(let x=162;x<259;x+=8){
   r(x,113,5,12,'#e4b481');r(x,113,2,11,ivory)
  }
  r(163,101,94,9,dark);r(163,102,94,7,bright)
  for(let x=166;x<255;x+=8){
   r(x,105,5,1,brass);r(x+1,104,3,3,brass);r(x+2,105,1,1,ivory)
  }
  c.save();c.translate(66,0)
  oval(144,105,10,2,oak);r(142,94,5,11,brass);r(135,95,19,3,brass)
  for(const x of [136,152]){
   r(x-2,85,5,10,wood);r(x-1,86,3,9,ivory)
   oval(x,82,2,3,brass);oval(x,82+Math.round(Math.sin(x+t*6)),1,2,ivory)
  }
  c.restore()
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
  // The bedroom is mirrored. The trolley stands at screen x144.
  oval(336,252,19,3,'#20182c88')
  for(const x of [324,348]){
   oval(x,251,4,4,ink);oval(x,251,2,2,brass);r(x-1,250,2,2,gold)
   panel(x-2,229,5,21,ink,brass);r(x-1,230,1,18,gold)
  }
  panel(320,243,33,6,ink,brass,wood)
  for(const x of [319,353]){
   panel(x-2,222,5,15,ink,brass)
   oval(x,222,3,3,ink);oval(x,222,2,2,gold);r(x,221,2,1,ivory)
  }
  panel(317,226,39,11,ink,brass,oak)
  r(320,228,33,5,tan);r(319,233,35,1,gold)
  oval(336,230,13,3,wood);oval(336,230,12,2,gold);oval(336,230,10,1,ivory)
  panel(322,235,29,9,ink,brass,dark)
  for(const x of [325,329,342,346])r(x,237,2,4,trim)
  heart(336,236,gold)
 }
 c.restore()
}

const press=pixelSprite(c=>token(c,'TROUSER PRESS'))
export function handOffPress(c,x,y,stocked,elapsed){
 const u=stocked?0:Math.min(1,elapsed/.42)
 if(u===1)return
 const scale=1.25*(1-u*u)
 c.save()
 c.translate(x-Math.round(16*scale),y-Math.round(16*scale+12*Math.sin(Math.PI*u)))
 c.scale(scale,scale);press(c);c.restore()
}
