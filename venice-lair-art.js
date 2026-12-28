import {pixelGrid} from './pixel-grid.js'
import {tools} from './works-art.js'
import {districts} from './venice-streets.js'

const ink='#100e24',deep='#181535',plum='#352454',violet='#594071',bone='#cbadb0',
 light='#ffe7bb',water='#123151',jade='#196071',mint='#48d4bd',ember='#fe8058'
const shore=new Set()
for(const [,x,y,w=1,h=1] of districts.lair)
 for(let i=0;i<w;i++)for(let j=0;j<h;j++)shore.add(x+i+15*(y+j))
const island=(x,y)=>x>0&&x<14&&y>=4&&y<=8&&!shore.has(x+y*15)
let background
function grotto(c){
 const {r,oval,line,glow}=tools(c)
 let seed=43
 const roll=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
 r(0,0,480,320,ink)
 // A flooded cavern seen through the ribs of a long-dead leviathan.
 for(let i=0;i<80;i++){
  const x=roll(480),y=75+roll(52)
  oval(x,y,12+roll(23),26+roll(44),i%2?plum:deep)
 }
 for(let x=0;x<480;x+=6){
  const h=10+roll(36)+Math.round(25*Math.cos(x/44))
  r(x,0,8,h+3,violet);r(x,0,7,h,deep)
 }
 r(0,110,480,210,water)
 for(let i=0;i<1100;i++)r(roll(480),110+roll(210),roll(13)+1,1,[jade,deep,water][i%3])
 for(const x of [70,350,409]){
  const y=43+roll(30)
  glow(x,102,65,mint)
  for(let i=-9;i<10;i++)r(x+i,y+roll(7),1,114-y,[jade,mint,water][roll(3)])
  for(let i=0;i<30;i++)oval(x-18+roll(37),110+roll(6),3,1,mint)
 }
 for(let i=0;i<5;i++){
  const x=208,a=42+i*27,b=44+i*15
  for(const [w,col] of [[15,ink],[12,violet],[8,bone],[3,light]]){
   for(let j=0;j<=96;j++){
    const u=j*Math.PI/96
    r(x+a*Math.cos(u)-w/2,125-b*Math.sin(u),w,w,col)
   }
  }
 }
 // Knuckles on the spine and torn strands of kelp caught on the ribs.
 for(let i=0;i<5;i++){
  const y=125-44-i*15
  for(const [w,col] of [[11,ink],[9,violet],[7,bone]]){
   oval(208,y+3,w,w-2,col)
   oval(208,y,w-4,w-2,col)
  }
  r(205,y,6,3,light);r(204,y+5,8,2,violet)
 }
 for(const x of [82,109,282,315]){
  const y=125-Math.round(104*Math.sqrt(1-((x-208)/150)**2))
  for(let i=-3;i<4;i++){
   const h=7+roll(34)
   r(x+i*3,y-3,3,h,deep);r(x+i*3,y,1,h-4,jade)
   if(i%2)oval(x+i*3,y+h-4,1,2,mint)
  }
 }
 for(const x of [8,46,412,449,472]){
  for(let i=0;i<5;i++)oval(x,20+i*24,16+roll(13),26,i%2?plum:deep)
 }
 for(let j=4;j<=8;j++)for(let i=1;i<14;i++){
  if(!island(i,j))continue
  const x=i*32,y=j*32
  if(!island(i,j+1)){
   r(x,y+32,32,12,ink);r(x+1,y+32,30,7,plum);r(x+3,y+40,26,1,jade)
  }
  r(x,y,32,32,plum)
  r(x+1,y,31,31,roll(2)?'#74506b':'#694866')
  if(!island(i,j-1))r(x,y,32,2,bone)
  for(let k=0;k<6;k++)r(x+roll(28),y+roll(30),3,1,roll(2)?'#936378':violet)
 }
 // Candles, red linen and a conspicuously empty dinner plate.
 oval(207,122,57,9,ink)
 r(155,102,105,24,ink);r(157,104,101,19,'#9b2548')
 for(let x=158;x<257;x+=5)r(x,107,2,14,'#611d41')
 r(157,119,101,2,ember);r(157,103,101,6,'#e34451')
 oval(208,104,20,5,ink);oval(208,103,19,4,light);oval(208,103,13,2,bone)
 for(const x of [165,252]){
  glow(x,88,31,ember)
  for(const i of [-6,0,6]){
   const y=i?93:85
   r(x+i-2,y,4,104-y,bone);r(x+i-1,y,2,101-y,light)
   oval(x+i,y-4,2,4,ember);r(x+i,y-6,1,4,light)
  }
 }
 for(const [x,y] of [[44,194],[101,255],[359,255],[392,263],[69,145],[152,294]]){
  oval(x,y,30,7,deep)
  for(let j=0;j<6;j++){
   const a=x-17+roll(35),b=y-roll(9),h=10+roll(29)
   line(a,b,a,b-h,2,jade)
   oval(a,b-h,5,4,jade);oval(a,b-h-2,4,2,mint);r(a,b-h-3,2,1,light)
  }
 }
 for(let i=0;i<13;i++){
  const x=325+roll(38),y=242+roll(11),v=roll(22)-16
  line(x,y,x+14,y+v,3,ink);line(x,y,x+14,y+v,2,bone)
  for(const [a,b] of [[x,y],[x+14,y+v]])oval(a,b,2,2,light)
 }
}
export function lairArt(c,t){
 if(!background){
  background=new OffscreenCanvas(480,320)
  grotto(pixelGrid(background))
 }
 c.drawImage(background,0,0)
 const {r}=tools(c)
 for(let i=0;i<35;i++){
  const x=i*61%480,y=275+i*17%44
  if(x>74&&x<340)continue
  r(x+Math.sin(t+i)*4,y,3+i%9,1,mint)
 }
}
