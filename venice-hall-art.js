import {pixelGrid} from './pixel-grid.js'
import {tools} from './works-art.js'

const ink='#14132e',deep='#142745',blue='#225375',jade='#2b908e',
 plum='#421f41',wine='#792f49',copper='#995039',amber='#db8738',gold='#ffd46c',cream='#fff0ac'
let layer

function gallery(c){
 const {r,line,oval,glow}=tools(c)
 let seed=341
 const pick=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 function band(x,y,w,colors){
  colors.forEach((col,i)=>r(x,y+i,w,1,col))
 }
 function gem(x,y,w,col){
  for(let i=-w;i<=w;i++)r(x-w+Math.abs(i),y+i,2*(w-Math.abs(i))+1,1,col)
 }
 function crown(x,y){
  for(let i=-2;i<=2;i++){
   const h=i%2?7:i?10:14,u=x+i*6
   line(u,y,u+2*i,y-h,3,copper);line(u,y,u+2*i,y-h,2,gold)
   gem(u+2*i,y-h,2,cream)
  }
  band(x-12,y-4,26,[amber,gold,copper,copper,gold,amber])
  gem(x,y-2,4,copper);gem(x,y-3,3,gold);gem(x,y-3,2,wine)
 }
 // The sea seen through the glass.
 r(0,0,480,320,deep)
 glow(245,-12,172,'#37f7dfec')
 for(let i=0;i<20;i++){
  const x=150+pick(203),w=1+pick(14)
  for(let j=0;j<130;j++)r(x-j*.42,j,w,1,'#abfff51a')
 }
 for(let i=0;i<22;i++){
  const x=pick(480),y=58+pick(56)
  r(x,y,16,70,'#19395b77');oval(x+8,y,8,11,'#19395b77')
  r(x+7,y-18,2,12,'#19395b77')
  for(let j=0;j<3;j++)r(x+3+4*j,y+4,2,10,'#183756')
 }
 for(let i=0;i<110;i++)r(pick(480),pick(111),1,1,'#a5fff588')
 for(const side of [52,428]){
  glow(side,3,111,'#2ceadad1')
  for(let i=0;i<7;i++){
   const u=side-30+pick(65)
   for(let j=0;j<93;j++)r(u-j*.4,j,2+i,1,'#e1fff922')
  }
  for(let i=0;i<8;i++){
   const x=side-20+pick(40),y=18+pick(52)
   oval(x,y,4,2,deep);line(x-6,y-2,x-6,y+2,1,deep);line(x-6,y-2,x-3,y+1,1,deep)
  }
 }
 for(let i=-49;i<=49;i++){
  const y=Math.round(5+51*(1-Math.sqrt(1-(i/50)**2)))
  r(240+i,0,1,y,plum);band(240+i,y-4,1,[copper,gold,amber,copper,ink,ink])
 }
 for(let i=-2;i<=2;i++)r(240+16*i,8+3*i*i,2,104-3*i*i,'#19335599')
 for(let j=0;j<3;j++){
  const y=114+j*5
  band(0,y,480,[ink,amber,copper,plum,ink])
 }
 for(let x=0;x<480;x+=12){
  r(x,95,5,20,ink);r(x+1,96,2,18,copper);oval(x+2,105,4,5,plum)
 }
 band(0,91,480,[ink,gold,amber,copper,ink])
 // Ribbed gilded shells above velvet recesses.
 for(const x of [144,336]){
  r(x-50,0,100,120,plum)
  for(let i=-8;i<=8;i++){
   const a=i*.179,u=x+44*Math.sin(a),y=80-54*Math.cos(a)
   for(const [w,col] of [[15,ink],[12,copper],[9,amber],[4,gold]]){
    const d=w>>1
    line(x-d,100-d,u-d,y-d,w,col)
    oval(u,y,d,d,col)
   }
  }
  // The ribbing terminates in a shallow, closed shell with a pearl.
  oval(x,100,35,23,ink);oval(x,100,33,21,copper);oval(x,100,31,20,plum)
  for(let i=-4;i<=4;i++)line(x,118,x+i*7,82+i*i*.7,2,wine)
  oval(x,111,12,10,ink);oval(x,110,10,9,blue);oval(x,108,9,8,'#81b5be')
  oval(x-2,106,6,5,'#c7e4da');oval(x-3,104,3,2,cream)
  oval(x,119,35,5,ink);oval(x,118,32,4,copper);oval(x,117,30,3,amber)
  band(x-35,122,71,[ink,plum,copper,plum,ink,ink])
 }
 // A single cast octopus holds up both vaults. The arms turn their
 // undersides towards the window, exposing rows of enamel suckers.
 function arm(points,radius){
  const path=[]
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-y))
   for(let j=0;j<n;j++)path.push([x+(u-x)*j/n,y+(v-y)*j/n])
  }
  for(const [extra,col,dy] of [[2,ink,0],[1,copper,0],[0,amber,-1],[-2,gold,-2]]){
   path.forEach(([x,y],j)=>{
    const w=Math.round(radius*(1-j/path.length)+1+extra)
    if(w>0)oval(x,y+dy,w,w,col)
   })
  }
  for(let i=5;i<path.length*.77;i+=8){
   const [x,y]=path[i],w=radius*(1-i/path.length)
   oval(x,y+w*.5,2,2,copper);oval(x,y+w*.5,1,1,gold)
  }
 }
 function column(x){
  r(x-12,0,25,127,ink)
  for(let i=-9;i<=9;i++)r(x+i,0,1,122,[plum,copper,amber,gold,amber,copper][(i+9)%6])
  r(x+4,0,7,122,'#57143785')
  for(const y of [8,17,100,111,118])band(x-14,y,29,[ink,gold,amber,copper,plum,ink])
  for(let i=-1;i<=1;i++)gem(x+i*7,23,4,amber)
  gem(x,24,4,gold);gem(x,24,2,jade)
 }
 for(const x of [14,90,194,286,390,466])column(x)
 for(let i=0;i<2;i++){
  c.save()
  if(i){c.translate(480,0);c.scale(-1,1)}
  arm([[236,65],[217,57],[207,40],[195,21],[181,13],[156,11],[144,5],[141,-7]],7)
  arm([[229,68],[218,69],[205,62],[192,54],[182,43],[182,34],[189,29],[198,31],[200,36],[197,40],[193,39]],6)
  arm([[234,74],[222,83],[207,87],[188,83],[181,76],[181,69],[187,65],[194,67],[195,71],[192,73]],6)
  arm([[238,76],[236,87],[228,98],[216,103],[207,101],[203,94],[206,89],[212,89],[214,92],[211,95]],5)
  c.restore()
 }
 // Fluted mantle and cabochon eyes.
 for(const [w,h,col] of [[22,29,ink],[20,27,copper],[18,26,amber],[15,24,gold],[13,22,amber]])oval(240,44,w,h,col)
 for(const d of [-1,1]){
  for(let i=1;i<=3;i++){
   const x=240+d*4*i
   line(240+d*i*2,23,x,36,2,gold);line(x,36,x-d*2,48,2,gold)
  }
  const x=240+d*12
  for(const [w,col] of [[11,ink],[9,gold],[8,copper],[7,ink],[5,jade]])oval(x,58,w,w,col)
  oval(x,59,5,2,ink);oval(x-2,55,1,1,cream)
  line(240+d*3,55,240+d*19,47,3,gold)
 }
 gem(240,49,6,copper);gem(240,49,5,gold);gem(240,49,3,wine)
 gem(240,65,6,copper);gem(240,63,5,cream);gem(240,65,4,amber)
 crown(240,22)
 for(const x of [52,428]){
  for(let i=-26;i<=26;i++){
   const y=Math.round(6+41*(1-Math.sqrt(1-(i/27)**2)))
   r(x+i,0,1,y,plum);band(x+i,y-4,1,[copper,gold,amber,copper,ink,ink])
  }
  for(const d of [-1,1])r(x+d*12,12,2,70,'#14223c99')
  r(x-26,54,53,2,'#14223c99')
  glow(x,92,42,'#ffa139ae')
 }
 // Gold plate and strings of pearls on the side shelves.
 for(const x of [51,425]){
  for(let i=0;i<3;i++){
   const u=x+i*20-19,y=95+(i%2)*10
   for(const d of [-1,1]){
    oval(u+8*d,y-13,5,8,amber);oval(u+8*d,y-13,3,6,plum)
   }
   oval(u,y-7,9,13,copper);oval(u-2,y-8,7,12,amber);oval(u-4,y-10,2,8,gold)
   band(u-6,y-21,13,[gold,amber,copper,amber]);band(u-8,y+3,17,[amber,gold,copper])
   gem(u,y-7,4,copper);gem(u,y-7,2,jade)
  }
  for(let i=0;i<115;i++){
   const u=pick(77)-38,y=117-pick(25-Math.floor(Math.abs(u)/2))
   band(x+u,y,5,[copper,i%3?amber:gold,copper])
  }
  for(let i=0;i<21;i++)oval(x-32+i*3,98+10*Math.sin(i*.32),1,1,cream)
  glow(x,96,48,'#ffb73b36')
 }
 // Reflected light in the basin.
 c.save();c.beginPath();c.rect(0,128,480,192);c.clip()
 r(0,128,480,192,deep)
 for(let i=0;i<2;i++){
  c.save()
  if(i){c.translate(480,0);c.scale(-1,1)}
  arm([[236,65],[217,57],[207,40],[195,21],[181,13],[156,11],[144,5],[141,-7]],7)
  arm([[229,68],[218,69],[205,62],[192,54],[182,43],[182,34],[189,29],[198,31],[200,36],[197,40],[193,39]],6)
  arm([[234,74],[222,83],[207,87],[188,83],[181,76],[181,69],[187,65],[194,67],[195,71],[192,73]],6)
  arm([[238,76],[236,87],[228,98],[216,103],[207,101],[203,94],[206,89],[212,89],[214,92],[211,95]],5)
  c.restore()
 }
 // Fluted mantle and cabochon eyes.
 for(const [w,h,col] of [[22,29,ink],[20,27,copper],[18,26,amber],[15,24,gold],[13,22,amber]])oval(240,44,w,h,col)
 for(const d of [-1,1]){
  for(let i=1;i<=3;i++){
   const x=240+d*4*i
   line(240+d*i*2,23,x,36,2,gold);line(x,36,x-d*2,48,2,gold)
  }
  const x=240+d*12
  for(const [w,col] of [[11,ink],[9,gold],[8,copper],[7,ink],[5,jade]])oval(x,58,w,w,col)
  oval(x,59,5,2,ink);oval(x-2,55,1,1,cream)
  line(240+d*3,55,240+d*19,47,3,gold)
 }
 gem(240,49,6,copper);gem(240,49,5,gold);gem(240,49,3,wine)
 gem(240,65,6,copper);gem(240,63,5,cream);gem(240,65,4,amber)
 crown(240,22)
 for(const x of [52,428]){
  glow(x,144,134,'#13c2b98f')
  for(let i=0;i<155;i++){
   const y=pick(126)
   r(x-43+pick(76),129+y,2+pick(15),1+pick(2),y<40?'#ffcd6266':'#85e8d63b')
  }
 }
 for(let i=0;i<700;i++)r(pick(480),129+pick(191),2+pick(19),1,pick(2)?'#0d13294d':'#4abeea26')
 c.restore()
 // A continuous curved mosaic rim follows the stepping of the grid.
 function width(y){
  return Math.round(149*Math.sqrt(1-((y-158)/138)**2))
 }
 for(const [drop,col] of [[23,ink],[20,blue],[16,deep],[12,ink],[9,copper],[6,amber],[4,plum],[1,gold],[0,copper]]){
  for(let y=125;y<=288;y++){
   const w=width(y)
   r(240-w,y+drop,w*2,1,col)
  }
 }
 for(let y=128;y<=287;y++){
  const w=width(y)-3
  for(let x=240-w;x<240+w;x++){
   const u=x%32,v=y%32,d=Math.abs(u-16)+Math.abs(v-16)
   const tile=(Math.floor(x/32)+Math.floor(y/32))%2
   const color=!u||!v?'#233657':d===15?'#4b8592':d<3?'#619da0':
    tile?'#365e78':'#3b697e'
   r(x,y,1,1,color)
  }
  for(const s of [-1,1])r(240+s*(w-4)-1,y,2,1,'#edc274ab')
 }
 for(let i=0;i<400;i++)r(240+pick(200)-100,130+pick(111),1+pick(6),1,'#b0e7e41c')
 for(const x of [144,336]){
  glow(x,146,69,'#ffb74c30')
  // Dark marble continues behind the full silhouette, down to a thin brass foot.
  for(const [y,w,col] of [[152,29,ink],[151,27,'#784141'],[150,27,plum],[149,27,ink],[147,26,deep],[145,26,ink],[143,25,'#22203d']])
   oval(x,y,w,8,col)
 }
 // The compass rose is inlaid flush with the surrounding marble.
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,h=i%2?24:40
  for(let j=0;j<h;j++){
   const w=4*(1-j/h),x=240+j*Math.cos(a),y=192+.68*j*Math.sin(a)
   for(const d of [-1,1])line(x,y,x+d*w*Math.sin(a),y-d*w*.68*Math.cos(a),1,d>0?'#679291':'#2e506b')
  }
 }
 for(const [w,col] of [[11,blue],[9,'#849b92'],[7,'#305774']])oval(240,192,w,Math.round(w*.68),col)
 // The near arcade breaks the reflection, with chains sagging over the water.
 for(const side of [-1,1]){
  c.save()
  if(side<0){c.translate(480,0);c.scale(-1,1)}
  for(const [x,y] of [[23,234],[86,313]]){
   oval(x,y+21,28,8,ink);oval(x,y+20,24,6,blue)
   r(x-17,y-47,35,67,ink)
   for(let i=0;i<5;i++){
    r(x-15+i*6,y-44,5,62,plum);r(x-15+i*6,y-44,2,62,copper)
   }
   for(const h of [-47,-39,8,16])band(x-22,y+h,45,[ink,amber,copper,plum,ink])
   oval(x,y-48,23,5,ink);oval(x,y-49,19,4,amber);oval(x,y-50,16,3,copper)
   oval(x,y-62,13,14,ink);oval(x,y-62,11,12,copper);oval(x+3,y-65,8,8,amber)
   oval(x+5,y-68,3,2,gold)
   for(const d of [-1,1])gem(x+15*d,y-37,4,copper)
  }
  for(let i=0;i<=16;i++){
   const x=34+i*3,y=189+Math.round(79*i/16+19*Math.sin(Math.PI*i/16))
   oval(x,y,3,3,ink);oval(x,y,2,2,copper);r(x,y-2,2,1,amber)
  }
  c.restore()
 }
 for(const x of [0,480])for(const y of [0,320])glow(x,y,110,'#0c09249e')
}

export function hallArt(c,t,v){
 if(!layer){
  layer=new OffscreenCanvas(480,320)
  gallery(pixelGrid(layer))
 }
 c.drawImage(layer,0,0)
 if(v.reduced)t=0
 const {r}=tools(c)
 for(let i=0;i<42;i++){
  const x=13+i*37%160,y=140+(i*73)%173
  if(y>148&&(x<44||x>75&&y<278||y>222&&x<118||y>248&&y<272))continue
  r((i%2?470-x:x)+Math.sin(t*2+i)*4,y+2*Math.cos(t*2+i),4+i%9,1,'#87ffe080')
 }
 for(let i=0;i<18;i++){
  const x=(i%2?34:410)+(i*37)%36,y=79-(i*29+Math.floor(t*9))%64
  r(x+Math.sin(i+t)*3,y,2,2,'#b7fff292')
 }
}
