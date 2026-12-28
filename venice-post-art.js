import {pixelGrid} from './pixel-grid.js'
import {tools} from './works-art.js'

import {postSpans as spans} from './venice-streets.js'
const ink='#171831',deep='#102845',blue='#22526e',green='#277987',sea='#46bbb2',foam='#aafce3',
 plum='#582b45',wine='#932f4a',red='#dc4849',peach='#ff9661',wood='#90463b',copper='#d47542',
 amber='#f4a549',gold='#ffd675',cream='#fff0bb'

function envelope({r,line},x,y){
 r(x-7,y-5,15,11,ink);r(x-6,y-4,13,9,cream)
 for(const d of [-1,1])line(x+d*6,y-4,x,y,1,wood)
 r(x-1,y,3,3,red);r(x-1,y,2,1,peach)
}

function bottle({r,oval},x,y){
 oval(x,y,6,5,ink);r(x-9,y-5,10,11,ink);r(x+4,y-3,8,7,ink)
 r(x-8,y-4,10,9,green);oval(x,y,5,4,sea);r(x+3,y-2,6,5,sea)
 r(x-6,y-2,8,5,cream);r(x-2,y-2,2,5,red)
 r(x-7,y-4,9,1,foam);r(x+6,y-3,2,7,foam);r(x+9,y-2,2,5,copper)
 r(x-8,y-3,1,5,foam);r(x-7,y+3,10,1,sea)
}

function mosaic(p,roll){
 const {r,line}=p
 for(const [row,[left,right]] of spans.entries()){
  const y=128+32*row
  for(let col=left;col<=right;col++){
   const x=col*32
   if(row<5&&(col<spans[row+1][0]||col>spans[row+1][1])){
    r(x,y+32,32,14,ink);r(x+1,y+33,31,9,plum);r(x+1,y+33,31,2,wood)
    for(let i=3;i<32;i+=5)r(x+i,y+36,2,5,ink)
   }
   r(x,y,32,32,'#713c48')
   r(x+1,y+1,31,31,['#b46955','#c07459','#bb7059'][roll(3)])
   r(x+1,y+1,31,1,'#e99867');r(x+1,y+1,1,31,'#df8a63')
   for(let i=0;i<22;i++)r(x+2+roll(25),y+2+roll(29),1+roll(5),1,i%2?'#ffcf902d':'#40193d21')
   for(let a=0;a<4;a++){
    const dx=[1,0,-1,0][a],dy=[0,1,0,-1][a]
    line(x+16+dx*14,y+16+dy*14,x+16-dy*14,y+16+dx*14,1,'#ffcb903f')
    const edge=dx?(dx<0?col===left&&col>0:col===right):!spans[row+dy]||
      col<spans[row+dy][0]||col>spans[row+dy][1]
    if(!edge||row===5&&dy===1)continue
    for(const [i,tint] of [ink,wood,gold,copper,plum,green,green,green,wood,amber].entries()){
     r(x+(dx<0?i:dx>0?31-i:0),y+(dy<0?i:dy>0?31-i:0),dx?1:32,dy?1:32,tint)
    }
    for(let n=4;n<32;n+=8)r(x+(dx<0?5:dx>0?24:n),y+(dy<0?5:dy>0?24:n),3,3,gold)
   }
  }
 }
}

function ocean(p,roll){
 const {r,oval,glow,line}=p
 r(0,0,480,320,deep)
 glow(358,0,198,'#45e8d6');glow(44,196,126,'#2198b798');glow(410,244,142,'#20789fd9')
 for(let i=0;i<36;i++){
  const x=roll(540),w=1+roll(21)
  for(let j=0;j<320;j+=2)r(x-j*.35,j,w,2,'#83ffef0c')
 }
 for(let i=0;i<380;i++)r(roll(480),roll(320),1+roll(4),1,'#a4fff935')
 // The reef passage recedes away from the inspection ring toward daylight.
 for(const d of [-1,1]){
  for(let j=0;j<140;j+=7){
   const u=368+d*(17+Math.floor(j*.26)+roll(10))
   oval(u,j,16,10,green);oval(u+d*13,j,20,13,blue)
   oval(u+d*32,j,27,19,deep)
  }
 }
 for(const [y,a,color] of [[82,60,ink],[80,54,blue],[81,49,deep],[79,45,ink],[72,28,deep],[66,20,blue],[62,15,green],[60,10,sea]]){
  oval(368,y,a,a,color)
  for(let j=0;j<24;j++){
   const u=j*Math.PI/12
   oval(368+a*Math.cos(u),y+a*Math.sin(u),2+roll(6),2+roll(5),color)
  }
 }
 glow(368,56,28,'#9bffdfbd')
 for(let i=0;i<8;i++)r(354+roll(21),52+roll(18),4+roll(5),1,foam)
 for(const d of [-1,1])for(let i=0;i<5;i++){
  const x=368+d*(12+i*4),y=77+i*10
  line(x,y,x+d*6,y+5,2,green);r(x,y,3,1,foam)
 }
}

function coral({r,line,oval,glow},roll,x,y,n){
 for(let i=0;i<n;i++){
  const u=x+roll(58)-29,v=y+roll(12),h=10+roll(40)
  const [base,tip]=[[green,sea],[wine,'#fc7974'],['#6450a2','#cc9aff'],[blue,green]][roll(4)]
  const stalk=(a,b,c,d)=>{
   line(a-1,b,c-1,d,5,ink);line(a,b,c,d,3,base);r(c,d,3,3,tip)
  }
  stalk(u,v,u,v-h)
  for(let j=0;j<3;j++){
   const k=u+(j%2?-1:1)*(4+roll(6)),l=v-Math.floor(h*(j+1)/4)
   stalk(u,l,k,l-6);stalk(k,l-6,k,l-11)
  }
 }
 for(let i=0;i<25;i++){
  const u=x+roll(72)-36,v=y+roll(19)-4
  oval(u,v,8,7,ink);oval(u,v-3,7,4,deep);r(u-3,v-7,5,2,blue)
  if(i%5===1){glow(u,v-8,11,'#22ffe5bd');r(u-2,v-9,3,2,foam)}
 }
}

function sortingBank(p,roll){
 const {r,line,oval,glow}=p
 const band=(x,y,w,colors)=>colors.forEach((col,j)=>r(x,y+j,w,1,col))
 r(16,35,264,114,ink)
 for(let row=0;row<4;row++)for(let col=0;col<10;col++){
  const x=28+24*col,y=39+row*19
  r(x,y,24,19,wood);r(x,y,2,19,copper);r(x+3,y,20,16,ink);r(x+4,y+6,18,10,plum)
  if(roll(4)){
   if(col>5)bottle(p,x+12,y+10)
   else{
    for(let j=0;j<roll(5);j++)r(x+4,y+13-j*2,17,1,amber)
    envelope(p,x+12,y+8-roll(3))
   }
  }
  band(x,y+15,24,[gold,copper,wood,ink])
  r(x+9,y+15,8,3,wood);r(x+10,y+15,6,2,gold)
 }
 for(const x of [19,277]){
  r(x-9,19,19,122,ink);r(x-6,21,13,120,wood);r(x-5,21,5,120,copper);r(x-4,21,2,114,gold)
  for(const y of [26,39,106,120])band(x-10,y,21,[ink,gold,amber,wood,ink])
  oval(x,69,11,15,ink);oval(x,69,9,13,copper);oval(x,69,7,11,gold);oval(x,69,4,10,cream)
  for(const y of [54,79])band(x-8,y,17,[ink,copper,gold,wood,ink])
  glow(x,69,36,'#ff972594')
 }
 band(6,23,284,[ink,gold,amber,copper,wood,ink,plum,red,red,wine,wine,ink,gold,copper,wood,ink])
 // The supervisor wears the roof and turns the central capstan.
 oval(148,39,39,41,ink);oval(148,39,37,39,wine);oval(148,36,35,38,red)
 for(const d of [-1,1]){
  const x=148+d*16
  oval(x,52,15,17,ink);oval(x,51,13,15,copper);oval(x,51,12,14,gold)
  oval(x,51,10,12,ink);oval(x,51,9,10,cream)
  for(const a of [-1,1])oval(x+a*12,51,1,1,cream)
 }
 oval(148,11,48,18,ink);oval(148,9,45,17,blue);oval(148,23,39,7,ink)
 band(110,16,76,[ink,gold,amber,copper,ink])
 tentacle(p,[[148,65],[148,96],[162,108],[172,103],[171,94],[165,93],[164,97]])
 // Winged wax seal above the pigeonholes.
 for(const d of [-1,1])for(let j=0;j<4;j++){
  const y=8+j*4
  line(148,y+10,148+d*(49-j*6),y,6,ink)
  line(148,y+11,148+d*(49-j*6),y+1,4,amber)
  line(148,y+11,148+d*(49-j*6),y+1,2,cream)
 }
 for(const [a,tint] of [[22,ink],[20,gold],[18,wood],[16,wine],[14,red]])oval(148,24,a,a,tint)
 envelope(p,148,24)
 r(0,127,287,32,ink);r(3,130,281,24,wood)
 for(let x=6;x<284;x+=31){
  r(x,131,29,21,copper);r(x+2,133,25,17,plum);r(x+3,135,23,14,wine)
  r(x+9,138,11,5,ink);r(x+10,138,9,3,amber)
 }
 band(0,152,287,[ink,amber,copper,wood,ink,ink])
}

function clerk(p,x,t,body,tip,sort){
 const {oval,r,line}=p
 const y=98+Math.round(2*Math.sin(t*3))
 for(const d of [-1,1])for(let i=0;i<3;i++){
  const u=x+d*(23+i*10),v=116-i*17+6*Math.sin(t*2+i+d)
  for(const [w,tint] of [[7,ink],[5,body],[2,tip]]){
   const a=Math.floor(w/2)
   line(x-a,y+11-a,u-a,v+6-a,w,tint);line(u-a,v+6-a,u+d*4-a,v-a,w,tint)
  }
  if(i===2)(sort?envelope:bottle)(p,u+d*5,v-3)
 }
 oval(x,y,19,17,ink);oval(x,y,17,15,body);oval(x-4,y-3,12,10,tip)
 for(const d of [-1,1]){
  oval(x+d*6,y,6,7,ink);oval(x+d*6,y,5,6,cream);oval(x+d*6+Math.round(2*Math.sin(t)),y,2,4,ink)
 }
 oval(x,y+9,5,4,body);oval(x,y+9,3,2,ink)
 oval(x,y-15,18,7,ink);oval(x,y-16,16,5,blue);r(x-13,y-14,27,2,gold)
 oval(x,y-11,14,2,ink);oval(x,y-16,3,3,gold);r(x-1,y-17,3,2,cream)
}

// Taper along a hand-drawn spine, with two-tone suckers on its underside.
function tentacle({oval},points){
 const spine=[]
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[u,v]=points[i],dist=Math.ceil(Math.hypot(u-x,v-y))
  for(let n=0;n<dist;n++)spine.push([x+(u-x)*n/dist,y+(v-y)*n/dist])
 }
 for(const [delta,tint] of [[2,ink],[0,wine],[-2,red],[-5,peach]]){
  spine.forEach(([x,y],j)=>{
   const a=12-Math.floor(j*10/spine.length)+delta
   if(a>0)oval(x,y+(delta<0?-2:0),a,a,tint)
  })
 }
 for(let i=4;i<spine.length;i+=9){
  const [x,y]=spine[i],a=12-Math.floor(i*10/spine.length)
  oval(x,y+a*.62,3,2,wine);oval(x,y+a*.62,2,1,gold)
 }
}

// Below the mosaic the sorting line divides into glass delivery pipes.
function tube({line,oval},points){
 for(const [width,col] of [[26,ink],[22,green],[18,deep],[15,blue]]){
  const n=width>>1
  for(let j=1;j<points.length;j++){
   const [x,y]=points[j-1],[u,v]=points[j]
   line(x-n,y-n,u-n,v-n,width,col)
  }
 }
 for(const [x,y] of points){
  oval(x,y,18,18,ink);oval(x,y,16,16,copper);oval(x,y,14,14,gold)
  oval(x,y,12,12,ink);oval(x,y,10,10,green)
  for(const d of [-1,1])oval(x+d*14,y,1,1,cream)
  oval(x-2,y-2,6,6,sea);oval(x-4,y-5,3,2,foam)
 }
}

let layer
export function postArt(c,t=0){
 if(!layer){
  layer=new OffscreenCanvas(480,320)
  const p=tools(pixelGrid(layer))
  let seed=7524
  const roll=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
  ocean(p,roll)
  for(const [x,y,n] of [[325,125,5],[447,125,10],[463,201,9],[26,262,12],[90,298,11],[144,316,7],[448,307,12],[383,304,10],[345,324,9]])coral(p,roll,x,y,n)
  tentacle(p,[[489,114],[474,142],[444,158],[438,184],[461,211],[465,234],[447,249],[425,247],[417,238],[420,230],[428,231]])
  tentacle(p,[[-8,317],[17,288],[32,253],[53,248],[70,261],[72,285],[62,301],[43,305],[29,295],[29,285],[34,280]])
  tube(p,[[164,221],[46,221],[46,281],[153,281],[153,338]])
  tube(p,[[263,269],[435,269],[435,342]])
  tentacle(p,[[485,337],[453,302],[432,299],[413,311],[397,313],[382,304],[381,291],[393,287],[395,294]])
  mosaic(p,roll)
  // Tile the same winged letter into the floor below the counter.
  const {line,r}=p
  for(const d of [-1,1])for(let i=0;i<4;i++){
   line(239+d*17,198+i*5,239+d*(46-i*6),190+i*7,4,'#894547')
   line(239+d*17,198+i*5,239+d*(46-i*6),190+i*7,2,'#f1ab6b')
  }
  r(222,196,36,24,'#894547');r(224,198,32,20,'#e29a60')
  for(const d of [-1,1])line(239+d*15,198,239,209,2,'#894547')
  p.oval(240,210,4,4,'#ad4642')
  tentacle(p,[[201,35],[234,9],[286,8],[308,28],[303,48],[290,54],[281,47],[283,37],[289,39]])
  tentacle(p,[[79,30],[48,7],[20,10],[3,30],[5,53],[21,56],[26,48],[23,41]])
  sortingBank(p,roll)
 }
 c.drawImage(layer,0,0)
 const p=tools(c),{r,oval}=p
 for(const x of [132,164]){
  oval(x+3*Math.sin(t*2),54,5,7,ink);oval(x+3*Math.sin(t*2)-2,51,2,2,cream)
 }
 for(const [x,y,w] of [[64,281,71],[289,269,128]]){
  c.save()
  c.beginPath();c.rect(x,y-10,w,21);c.clip()
  for(let i=0;i<2;i++)bottle(p,x+(t*46+y+i*86)%172-14,y)
  r(x,y-9,w,2,foam);r(x,y-5,w,2,'#b3fff741');r(x,y+9,w,1,sea)
  c.restore()
 }
 clerk(p,81,t,'#238f95',sea,true)
 clerk(p,207,t+2,'#9452af','#db8ad7',false)
 r(0,115,287,17,ink);r(2,118,282,10,blue)
 for(let x=4;x<284;x+=14){
  oval(x,123,5,5,ink);oval(x,123,4,4,copper);oval(x,123,2,2,wood)
  r(x+3*Math.sin(t*6),123+3*Math.cos(t*6),2,2,gold)
 }
 r(0,115,287,1,gold);r(0,129,287,1,amber)
 for(let i=0;i<8;i++){
  const x=(t*18+i*36)%288
  if(x<147)envelope(p,x,109)
  if(x>=147&&x<277)bottle(p,x,109)
 }
 for(const x of [0,147,277]){
  r(x-10,100,21,27,ink);r(x-8,102,17,24,wood);r(x-7,102,5,24,copper)
  r(x-8,103,17,2,gold);oval(x,122,8,8,ink);oval(x,122,6,6,amber);oval(x,122,4,4,wood)
 }
 for(const [x,y] of [[39,324],[116,349],[370,103],[442,298],[460,190]]){
  for(let j=0;j<7;j++){
   const h=(j*31+t*17)%123,u=x+8*Math.sin(j+t)+j*2,v=y-h
   oval(u,v,j%3,j%3,'#87efff66');r(u-1,v-1,1,1,foam)
  }
 }
}
