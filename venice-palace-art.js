import {pixelGrid} from './pixel-grid.js'
import {tools} from './works-art.js'
import {worktable} from './venice-gallery.js'
import {districts} from './venice-streets.js'

const ink='#201932',plum='#4f2143',wine='#822445',red='#bc324d',silk='#e95152',
 brass='#a45438',amber='#e79240',gold='#ffd36d',cream='#fff0b4',
 navy='#163751',jade='#20858a',mint='#85e2ca'

function salon(c){
 const {r,line,oval,glow}=tools(c)
 function band(x,y,w,colors){
  colors.forEach((color,i)=>r(x,y+i,w,1,color))
 }
 function gem(x,y,a,color){
  for(let i=-a;i<=a;i++){
   const k=a-Math.abs(i)
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 function pearl(x,y,a){
  oval(x,y,a,a,plum);oval(x,y-1,a-1,a-1,'#dfa271')
  oval(x-1,y-2,a-2,a-2,cream);r(x-1,y-3,2,2,'#fffce9')
 }
 r(0,0,480,320,navy)
 for(const x of [70,207,371]){
  glow(x,27,118,'#46ffe9e8')
  for(let j=0;j<110;j++)for(const [dx,w] of [[15,13],[35,4],[-14,6]])
   r(x+dx-j*.55,j,w,1,'#bdfcee19')
 }
 for(const x of [45,435]){
  glow(x,241,129,'#1ea8a6bb')
  for(let i=0;i<36;i++){
   const u=x-70+i*5,h=45+i*37%88
   for(let j=0;j<h;j++){
    const dx=Math.round(4*Math.sin(j/11+i))
    r(u+dx,319-j,3,1,i%3?'#154359':jade)
    if(j%16===0)oval(u+dx+(j%32?3:-3),315-j,3,6,i%3?'#154359':jade)
   }
  }
 }
 function coral(x,y,h,d){
  const u=x+d*Math.floor(h/3)
  for(const [w,col] of [[6,ink],[4,red],[2,'#ff8360']]){
   const k=w/2
   line(x-k,y-k,u-k,y-h/2-k,w,col)
   line(u-k,y-h/2-k,u-k,y-h-k,w,col)
  }
  oval(u,y-h,2,2,gold)
  if(h>15){
   coral(u,y-h*.65,Math.floor(h*.55),-d)
   coral(u,y-h*.8,Math.floor(h*.65),d)
  }
 }
 for(const [x,y,h,d] of [[15,232,42,1],[58,251,26,-1],[94,273,20,-1],[448,251,27,-1],[459,238,30,1],[378,278,23,1]])coral(x,y,h,d)
 // The palace grows out of a colossal crowned octopus. Each arm tapers
 // down to a coil, with gilded cups on the inside of the curve.
 function arm(points){
  const chain=[]
  for(let i=1;i<points.length;i++){
   const [x,y,w]=points[i-1],[u,v,h]=points[i]
   const n=Math.ceil(Math.hypot(u-x,v-y))
   for(let j=0;j<n;j++){
    const f=j/n
    chain.push([x+(u-x)*f,y+(v-y)*f,Math.round(w+(h-w)*f)])
   }
  }
  for(const [dy,d,col] of [[0,0,ink],[0,2,plum],[-1,3,wine],[-3,5,red],[-5,9,silk]]){
   for(const [x,y,w] of chain)if(w>=d)oval(x,y+dy,w-d,w-d,col)
  }
  for(let i=4;i<chain.length;){
   const [x,y,w]=chain[i],a=Math.max(2,Math.round(w*.3))
   if(w>12){
    oval(x-2,y-w*.42,3,2,'#ff8360')
    oval(x+3,y-w*.37,1,1,'#ffbe75')
    oval(x+5,y-w*.13,2,1,wine)
   }
   pearl(x,y+w*.65,a)
   i+=2*a+5
  }
 }
 function mirror(draw){
  draw();c.save();c.translate(480,0);c.scale(-1,1);draw();c.restore()
 }
 mirror(()=>{
  arm([[202,33,26],[135,8,21],[88,16,19],[38,6,16],[15,11,15],[9,27,13],[25,71,12],[23,115,8],[6,140,4]])
  arm([[195,40,22],[168,19,19],[137,17,14],[115,31,11],[110,51,9],[121,61,8],[135,58,6],[138,48,5],[130,44,3]])
  arm([[220,40,18],[198,71,15],[202,98,12],[191,114,10],[164,120,5]])
 })
 for(const [w,h,col] of [[85,68,ink],[82,66,plum],[77,65,wine],[71,57,red],[63,48,silk]])
  oval(240,1,w,h,col)
 for(const x of [190,290]){
  for(const [w,h,col] of [[24,23,ink],[22,21,brass],[21,20,gold],[18,17,wine],[16,14,ink],[14,12,jade],[12,10,mint],[9,4,navy]])
   oval(x,38,w,h,col)
  r(x-8,31,5,4,cream)
 }
 for(let i=-2;i<=2;i++){
  const y=11+Math.abs(i)*2
  gem(240+i*15,y,11,plum);gem(240+i*15,y,9,gold);gem(240+i*15,y,6,amber)
  pearl(240+i*15,y,5)
 }
 for(const [a,col] of [[29,ink],[27,amber],[25,gold],[23,plum],[21,ink],[18,navy]]){
  oval(240,60,a,a,col);r(240-a,60,2*a+1,68,col)
 }
 glow(240,61,24,'#45e2d584')
 for(let y=68;y<128;y+=6){
  band(220,y,41,[cream,amber,brass,brass,plum,ink])
  band(227,y,27,[silk,red,wine,wine,plum,ink])
 }
 pearl(240,32,8)
 // The tailor's gowns hang below one of the curled arms.
 band(305,54,151,[ink,gold,brass,plum,ink])
 for(let i=0;i<6;i++){
  const x=318+i*24
  line(x,57,x,64,2,amber)
  for(const d of [-1,1])line(x,61,x+d*9,66,2,amber)
  for(let j=0;j<46;j++){
   const w=j<10?7-Math.floor(j/3):4+Math.floor((j-10)/6)
   r(x-w,65+j,2*w+1,1,ink)
   r(x-w+1,65+j,2*w-1,1,[jade,wine,'#825391','#4776a0',red,jade][i])
   r(x-w+2,65+j,2,1,'#fff4bf54');r(x+1,65+j,2,1,'#33143c60')
  }
  band(x-4,76,9,[gold,brass]);gem(x,77,2,cream)
 }
 for(const x of [0,280]){
  r(x,122,200,40,plum)
  for(let i=3;i<200;i+=16){
   r(x+i,124,11,30,wine);r(x+i,124,2,30,red)
   gem(x+i+5,139,4,brass);gem(x+i+5,139,2,gold)
  }
  band(x,154,200,[ink,gold,amber,brass,plum,ink])
 }
 // Marble paving follows the same stepped outline as the collision mask.
 const cut=new Set()
 for(const [kind,x,y,w=1] of districts.palace)if(kind!=='tailor')
  for(let i=0;i<w;i++)cut.add(15*y+x+i)
 function paved(i,j){return i===14&&j===5||i>=1&&i<=13&&j>=4&&j<=8&&!cut.has(j*15+i)}
 for(let j=4;j<=8;j++)for(let i=1;i<=14;i++){
  if(!paved(i,j))continue
  const x=i*32,y=j*32
  r(x,y,32,32,'#88515a')
  r(x+1,y+1,31,31,(i+j)%2?'#ce866e':'#c47b68')
  gem(x+16,y+16,15,'#e6a478');gem(x+16,y+16,13,'#d79673')
  gem(x+16,y+16,3,'#b96b5f');gem(x+16,y+15,1,gold)
  if(!paved(i,j+1)){
   band(x,y+29,32,[cream,gold,amber,brass,plum,ink])
   r(x,y+35,32,11,ink);r(x+1,y+35,30,8,plum);r(x+3,y+35,26,5,brass)
   band(x,y+43,32,[amber,brass,ink])
  }
  for(const d of [-1,1])if(!paved(i+d,j)&&i!==14){
   r(x+(d<0?0:29),y,3,32,brass);r(x+(d<0?1:30),y,1,32,gold)
  }
 }
 for(const [d,col] of [plum,amber,gold,wine,red].entries()){
  r(224+d,128,32-2*d,64-d,col)
  r(129,160+d,351,32-2*d,col)
  oval(151,180,51-d,20-d,col)
 }
 for(let x=208;x<480;x+=16)if(x<224||x>256)for(const y of [165,186])gem(x,y,2,amber)
 for(const [a,b,col] of [[64,30,brass],[62,29,gold],[58,27,wine],[53,25,red],[50,23,wine]])
  oval(240,240,a,b,col)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  line(239,239,239+45*Math.cos(a),239+19*Math.sin(a),2,red)
  gem(240+55*Math.cos(a),240+25*Math.sin(a),2,amber)
 }
 for(const [a,col] of [[16,wine],[12,amber],[10,brass]])oval(240,237,a,Math.round(a*.8),col)
 for(const x of [234,246])oval(x,239,2,1,gold)
 for(const d of [1,-1])for(let i=0;i<4;i++){
  const u=240+d*(4+i*8),y=254-i*i
  line(239+d*4,243,u,y-3,2,amber);line(u,y-3,u+3*d,y,2,amber);line(u+3*d,y,u+6*d,y-3,2,amber)
 }
 // Scallop throne, its flutes converging above the cushion.
 for(const [a,b,col] of [[60,13,ink],[58,12,brass],[56,10,gold],[52,8,plum],[47,7,wine]])
  oval(131,148,a,b,col)
 for(const [size,col] of [[23,ink],[21,brass],[19,gold],[16,amber],[12,brass],[9,amber]]){
  for(let i=-3;i<=3;i++){
   const a=i*.34
   for(let j=0;j<=70;j++)oval(141+48*Math.sin(a)*j/70,135-66*Math.cos(a)*j/70,size>>1,size>>1,col)
  }
 }
 for(let i=-3;i<=3;i++){
  const a=i*.34
  line(140,134,140+48*Math.sin(a),134-66*Math.cos(a),2,gold)
  pearl(141+48*Math.sin(a),135-66*Math.cos(a),4)
 }
 for(const [a,col] of [[32,ink],[30,gold],[27,brass],[25,wine],[20,red]]){
  oval(141,117,a,a,col);r(141-a,117,2*a+1,26,col)
 }
 for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)gem(141+12*i,107+11*j,2,amber)
 oval(141,142,28,8,ink);oval(141,141,27,7,silk);oval(141,143,26,5,wine)
 pearl(141,92,6)
 worktable(c,256,128)
 mirror(()=>{
  arm([[-28,235,32],[17,247,26],[69,273,21],[114,283,18],[137,275,14],[143,265,8],[132,264,4]])
 })
 for(const x of [0,480])for(const y of [0,320])glow(x,y,125,'#160d3599')
}
let layer
export function palaceArt(c,t,v){
 if(!layer){
  layer=new OffscreenCanvas(480,320)
  salon(pixelGrid(layer))
 }
 c.drawImage(layer,0,0)
 const {r,oval}=tools(c)
 if(v.reduced)t=0
 // Small silhouettes schooling past the open side of the throne.
 for(let i=0;i<5;i++){
  const x=45+i*9+5*Math.sin(t*.8+i*.3),y=57+(i*17)%32+2*Math.cos(t*2+i)
  oval(x,y,5,2,navy)
  for(let j=0;j<4;j++)r(x-8+j,y-3+j,1,7-2*j,navy)
  r(x+2,y-1,1,1,gold)
 }
 for(let i=0;i<36;i++){
  const x=(i%2?421:8)+i*17%53+3*Math.sin(t+i),y=320-(i*41+t*10)%105
  oval(x,y,i%3,i%3,'#8fead055');r(x-1,y-1,1,1,mint)
 }
}
