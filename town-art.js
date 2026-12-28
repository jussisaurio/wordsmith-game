import {pixelGrid} from './pixel-grid.js'
import {pixelSprite} from './pixel-sprite.js'
import {botany} from './town-botany.js'
import {snacks,drawDrink} from './town-snacks.js'
import {utensils} from './town-utensils.js'
import {prop} from './town-props.js'
import {food,teaLeaves} from './town-food.js'
import {sprite} from './inn-art.js'
import {paint} from './room-art.js'

const objects=new Set('WHEELBARROW|WHEEL|BARROW|WATERWHEEL|FLYWHEEL|WATER|ROCK|FIREWOOD|FIRE|WOOD|HIVE|FLY|FIREFLY|BUTTERFLY|BAR FLY'.split('|'))
const inn=new Set('FLOWERBED|FLOWER|BED|HONEYCOMB|HONEY|COMB|WATER BED|BEDROCK|BEAR|AWAKE'.split('|'))

// Interior centre and usable half-width in each 32px vessel sprite.
const rims={
 'TEA BOWL':[16,11,9], 'WATER BOWL':[16,15,11], 'CAKE PAN':[16,13,11],
 PAN:[12,17,9],BEDPAN:[14,16,8],BOWL:[16,14,11],
 CUP:[14,11,7],TEACUP:[14,11,7],WHEELBARROW:[13,7,10]
}
// A loose ingredient can occupy only part of its world sprite, e.g. a pat
// of butter without the plate. Each entry gives the crop and its inset.
const looseSprites={BUTTER:[5,9,22,16,2]}
let miniature
// A glossy ribbon of batter folds over itself. Fit its footprint to the rim.
function batter(c,x,y,width,depth){
 const dot=(u,v,w,h,color)=>{
  c.fillStyle=color
  c.fillRect(Math.round(u),Math.round(v),w,h)
 }
 for(let row=-depth;row<=depth;row++){
  const a=Math.round(width*Math.sqrt(1-(row/(depth+.25))**2))
  dot(x-a,y+row,2*a+1,1,'#793829')
  dot(x-a+1,y+row,2*a-1,1,row===depth?'#ca6e32':row>=depth-1?'#e79b36':'#ffda70')
 }
 for(let i=0;i<80;i++){
  const u=i/80,angle=u*10+.4
  const a=x+Math.cos(angle)*(1-u)*width*.8
  const b=y+Math.sin(angle)*(1-u)*(depth-1)-depth*.22
  dot(a,b+1,1,1,'#e79b36')
  dot(a,b,1,1,Math.cos(angle)<0?'#fff8cd':'#ffef9f')
 }
 dot(x-width*.55,y-depth*.55,2,1,'#fffbea')
}
function drawLoad(c,[x,y,radius],load,t){
 const {material}=load
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const width=radius
 if(drawDrink(c,material,x,y,width,t))return
 if(material==='TEA'){
  teaLeaves(c,x,y,width)
 }else if(material==='BATTER'){
  batter(c,x,y,width,Math.round(width*.37))
 }else if(material==='FLOUR'){
  r(x-width,y,2*width+1,2,'#dd9949')
  for(let i=0;i<6;i++){
   const a=width-i
   r(x-a,y-i,2*a+1,1,'#ffdfa2')
   r(x-a,y-i,2*a-2,1,'#fff9dc')
  }
 }else{
  // Rasterize before shrinking to keep individual pixels crisp.
  miniature??=pixelGrid(new OffscreenCanvas(32,32))
  miniature.clearRect(0,0,32,32)
  drawSprite(miniature,material,t,null)
  const [u,v,w,h,inset]=looseSprites[material]??[0,0,32,32,0]
  const size=Math.min(2*radius-inset,2*y+2,Math.ceil(w*.62))
  const height=Math.round(size*h/w)
  c.imageSmoothingEnabled=false
  c.drawImage(miniature.canvas,u,v,w,h,x-size/2,Math.max(0,y+4-height),size,height)
 }
}

// Draw into one transparent 32x32 cell. Resolve the whole spelling before
// drawing so a fire-wheel blooms rather than behaving like a wheel on fire.
import {token} from './gramophone-art.js'
export const drawWord=pixelSprite(drawWordPixels)
function drawWordPixels(c,word,t=0,load=null,motion,subject){
 const name=word.toUpperCase()
 const drawn=drawSprite(c,name,t,load,motion,subject)
 const rim=rims[name]
 if(!rim||!load?.amount)return drawn
 if(name==='BOWL'&&['WATER','FLOUR'].includes(load.material))return drawn
 c.save()
 drawLoad(c,rim,load,t)
 c.restore()
 return drawn
}
function drawSprite(c,name,t,load,motion,subject){
 if(token(c,name,t,motion,subject))return true
 if(botany(c,name,t)||snacks(c,name,t)||utensils(c,name,t))return true
 if(objects.has(name)){prop(c,name,t);return true}
 if(inn.has(name)){sprite(c,name,t);return true}
 if(name==='BAR'){paint(c,'bar',t);return true}
 if(food(c,name,t))return true

 c.save()
 const ink='#25182e',plum='#732935',nut='#8c402b',rust='#c16835',tan='#faa759'
 const cream='#ffe5ad',white='#fffae3',gold='#ffd242',scarlet='#ed3925',pink='#f887aa'
 const green='#1b5945',leaf='#68b241',mint='#b7d853',slate='#475974',blue='#6ea3bf',ice='#aee6e3'
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/(b+.1)**2))
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 function ball(x,y,a,b,color,hi){
  oval(x,y,a,b,ink);oval(x,y,a-1,b-1,color)
  if(hi)oval(x,y-1,a-2,b-2,hi)
 }
 function line(x,y,X,Y,size,color){
  const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
  for(let i=0;i<=n;i++)r(Math.round(x+(X-x)*i/n)-Math.floor(size/2),Math.round(y+(Y-y)*i/n)-Math.floor(size/2),size,size,color)
 }
 function sparkle(x,y){
  const a=1+Math.round(Math.sin(x+t*6))
  r(x-a,y,1+2*a,1,white);r(x,y-a,1,1+2*a,white)
 }
 function stem(x,y){
  oval(16,28,8,2,'rgba(24,18,40,.35)')
  line(16,28,x,y,3,ink);line(16,28,x,y,1,mint)
  for(const d of [-1,1]){
   const h=d===1?22:24
   oval(16+6*d,h,5,3,green);oval(16+6*d,h-1,4,2,leaf)
   line(16,h+2,16+9*d,h-2,1,mint)
  }
 }
 const sway=Math.round(Math.sin(t*2)),x=16+sway
 switch(name){
 case 'FIRECRACKER':{
  // Rolled scarlet paper, foil cuffs and a curled, unlit fuse.
  oval(16,28,10,2,'#24122866')
  oval(15,26,8,3,ink)
  r(7,10,17,17,ink);r(8,10,15,17,plum);r(9,11,12,16,scarlet)
  r(10,12,2,14,'#ff8152')
  for(const a of [12,25]){
   for(let i=8;i<=22;i++){
    const dy=Math.floor((i-15)**2/23)
    r(i,a-dy,1,2,i>20?'#dd8b34':gold)
   }
   r(10,a-1,2,2,white)
  }
  oval(15,10,8,3,ink);oval(15,10,7,2,'#ff9b67');oval(15,10,5,1,scarlet)
  for(const [w,col] of [[3,ink],[1,cream]]){
   line(15,10,15,6,w,col);line(15,6,19,4,w,col)
   line(19,4,22,5,w,col);line(22,5,25,3,w,col)
  }
  r(24,2,3,3,ink)
  for(const [i,w] of [0,1,1,5,4,3,2,3,3].entries())r(15-w,15+i,2*w+1,1,gold)
  r(15,22,1,1,scarlet);r(14,23,3,1,scarlet);r(14,18,2,2,white)
  break
 }
 case 'CRACKER':{
  // Scalloped edges, blistered crust and punched holes.
  oval(16,26,12,3,'#24122855')
  for(const [a,b,col] of [[3,18,ink],[2,18,rust],[2,16,tan],[1,15,'#ffda83']]){
   oval(16,b,10,9,col)
   for(let i=0;i<12;i++){
    const angle=i*Math.PI/6
    oval(16+Math.round(10*Math.cos(angle)),b+Math.round(9*Math.sin(angle)),a,a,col)
   }
  }
  for(const [u,v] of [[16,9],[10,12],[22,12],[16,15],[10,18],[22,18],[16,21]]){
   r(u-1,v,3,3,cream);r(u-1,v-1,3,3,rust);r(u-1,v-1,2,2,nut)
  }
  for(const [u,v] of [[11,8],[13,16],[19,12],[20,21],[8,15],[16,24],[23,16],[13,20]])r(u,v,2,1,white)
  break
 }
 case 'BATTER':
  oval(16,25,14,3,'rgba(24,18,40,.35)')
  batter(c,15,19,14,7)
  r(4,24,3,2,nut);r(4,24,2,1,cream)
  r(26,11,3,2,nut);r(26,10,2,2,gold)
  sparkle(10,15)
  break
 case 'BOWL':{
  const navy='#25395a',slate='#366a8d',blue='#429cb5',ice='#92e5dd'
  const flour='#fff9dc',cream='#ffdfa2',ochre='#dd9949'
  c.translate(16,16)
  // Glazed ceramic with a single painted gold leaf.
  oval(0,9,10,3,ink)
  oval(0,9,8,2,slate)
  for(let i=0;i<11;i++){
   const a=14-Math.floor(i*i*.07)
   r(-a,i,a*2+1,1,ink)
   r(1-a,i,a*2-1,1,navy)
   r(2-a,i,a*2-5,1,slate)
   if(i<9)r(2-a,i,a*2-9,1,blue)
  }
  r(-10,5,2,2,ice)
  oval(0,-2,15,7,ink)
  oval(0,-2,14,6,ice)
  oval(0,-2,12,5,navy)
  oval(0,-1,11,4,slate)
  r(-8,-7,7,1,flour)
  r(-4,7,8,1,navy);r(-3,6,6,1,gold);r(-2,5,4,1,flour)
  if(!load?.amount||!['WATER','FLOUR'].includes(load.material))break
  if(load.material==='WATER'){
   oval(0,0,9,3,'#2885cd');oval(0,-1,8,2,'#65dafe')
   r(-5,-2,4,1,white);r(3,-1,2,1,white)
   break
  }
  oval(0,0,11,2,ochre)
  oval(0,-1,11,3,cream)
  oval(-1,-3,9,3,flour)
  oval(1,-5,6,3,flour)
  oval(-1,-7,4,2,white)
  r(4,-4,2,1,cream);r(-6,-2,2,1,cream)
  break
 }
 case 'FIRE-WHEEL':
  stem(x,13)
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,dx=Math.round(8*Math.cos(a)),dy=Math.round(8*Math.sin(a))
   ball(x+dx,12+dy,3,3,gold,cream)
   line(x+dx,12+dy,x,12,3,scarlet)
  }
  ball(x,12,5,5,plum,nut)
  for(const [u,v] of [[-2,-2],[1,-3],[3,0],[1,2],[-2,1]])r(x+u,12+v,1,1,gold)
  break
 case 'BUTTERFLOWER':
 case 'WATER BUTTERCUP':{
  const wet=name==='WATER BUTTERCUP'
  if(wet){
   oval(16,24,15,4,blue);oval(16,23,13,3,ice);oval(15,22,10,3,green);oval(14,21,9,2,leaf)
   sparkle(28,24)
  }else stem(x,13)
  const y=wet?15:12
  for(const [dx,dy] of [[0,-5],[6,-1],[-6,-1],[-4,4],[4,4]]){
   ball(x+dx,y+dy,4,4,wet?ice:gold,wet?white:cream)
  }
  ball(x,y,3,3,tan,gold);r(x-1,y-2,2,1,white)
  break
 }
 case 'HONEYFLOWER':
  stem(x,14)
  for(const [dx,y] of [[-7,14],[7,14],[0,16],[-4,9],[4,9],[0,5]]){
   ball(x+dx,y,4,3,plum,scarlet);r(x+dx-1,y-2,2,1,pink)
   r(x+dx,y+1,2,3,tan);r(x+dx,y+1,1,2,gold)
  }
  oval(x+7,17+Math.floor(t*4)%6,1,2,gold)
  break
 case 'CUPFLOWER':
  stem(x,18)
  for(let j=0;j<12;j++){
   const w=Math.max(2,11-j)
   r(x-w,8+j,2*w+1,1,ink);r(x-w+1,8+j,2*w-1,1,gold)
   r(x+Math.floor(w/2),8+j,1,1,rust)
  }
  ball(x,8,12,5,gold,cream);oval(x,8,7,3,plum)
  r(x-1,6,3,4,tan);oval(x,5,3,1,gold)
  break
 case 'BUTTERFLY FLOWER':
  stem(x,14)
  for(const d of [-1,1]){
   ball(x+d*5,16,5,4,'#a0498e',pink)
   ball(x+d*6,9,6,6,'#90459a','#f7aabe')
   oval(x+d*6,10,3,3,white);oval(x+d*5,12,2,2,plum)
   r(x+d*7,8,2,1,scarlet);r(x+d*6,15,2,2,white)
  }
  ball(x,13,3,4,tan,gold)
  break
 case 'ROW':{
  // A row of ducklings trying to keep in step.
  for(let i=0;i<3;i++){
   const phase=t*7-i*1.35
   const x=5+i*10,y=16+Math.round(Math.sin(phase))
   oval(x,23,4,1,'#29172980')
   for(const side of [-1,1]){
    const foot=x+side*2+Math.round(Math.cos(phase)*side)
    r(foot-1,21,3,2,ink);r(foot,21,2,1,tan)
   }
   ball(x,y+2,5,4,rust,gold)
   ball(x+1,y-3,4,4,tan,gold)
   r(x-1,y-6,3,1,cream);r(x+2,y-4,1,2,ink)
   r(x+4,y-2,2,2,ink);r(x+3,y-2,3,1,tan)
   r(x-3,y+1,4,2,cream);r(x-2,y+3,2,1,tan)
  }
  break
 }
 case 'BARBED':
  for(const u of [3,25]){
   r(u,6,4,22,ink);r(u+1,7,2,19,rust);r(u+1,7,1,17,cream)
  }
  for(const y of [11,21]){
   line(2,y,29,y,3,ink);line(2,y,29,y,1,ice)
   for(const u of [10,20]){
    for(const d of [-1,1]){
     line(u-2,y-3*d,u+2,y+3*d,2,ink)
     line(u-2,y-3*d,u+2,y+3*d,1,slate)
    }
    r(u-1,y-1,2,2,white)
   }
  }
  sparkle(21,8)
  break
 case 'BEDPAN':
  oval(16,26,13,2,'rgba(24,18,40,.32)')
  ball(14,20,12,7,slate,blue)
  r(19,13,12,10,ink);r(19,14,11,8,blue)
  ball(14,16,12,7,ice,white);oval(14,16,8,4,slate);oval(14,17,6,2,ink)
  r(22,14,8,3,white);r(24,18,6,2,ice)
  for(let i=0;i<2;i++)for(let j=0;j<6;j++)r(10+7*i+Math.round(Math.sin(t*5+j)),3+j,2,1,'#b4d553')
  sparkle(5,14)
  break
 case 'ROCK CAKE':
  ball(16,24,14,4,blue,white)
  ball(16,20,12,6,nut,rust)
  for(const [u,v,a] of [[9,16,5],[21,15,6],[15,11,5],[15,18,5]]){
   ball(u,v,a,a-1,rust,tan);r(u-2,v-2,4,1,cream);r(u+1,v,2,2,plum)
  }
  r(6,23,2,1,nut);r(25,24,2,1,rust);r(8,21,2,2,gold)
  break
 case 'FIREWATER':{
  // Square shoulders, wax seal, dark paper label and a low glass on ice.
  const amber='#d97617',whiskey='#91400f',glass='#bde4ed'
  oval(16,28,14,2,'#24133355')
  r(9,1,7,10,ink);r(10,2,5,8,whiskey)
  r(8,1,9,5,ink);r(9,2,7,2,plum);r(10,2,2,2,scarlet)
  r(9,4,7,1,tan);r(10,6,1,4,cream);r(11,6,2,5,amber)
  r(7,9,11,2,ink);r(5,10,15,2,ink);r(4,11,17,17,ink);r(5,28,15,1,ink)
  r(6,11,13,16,whiskey);r(8,10,9,2,amber);r(5,12,14,3,amber)
  r(5,12,1,14,cream);r(7,11,4,1,white);r(6,12,2,2,gold)
  r(7,24,11,3,amber);r(7,26,6,1,gold);r(5,27,14,1,rust)
  r(6,14,13,10,ink);r(7,15,11,1,tan);r(8,23,9,1,tan)
  r(8,17,2,3,cream);r(15,17,2,3,cream);r(12,18,1,2,cream)
  r(9,20,3,1,cream);r(13,20,3,1,cream);r(10,21,1,1,cream);r(14,21,1,1,cream)
  // Wide rim and heavy transparent base.
  r(17,18,14,8,ink);r(18,26,12,4,ink);r(19,30,10,1,ink)
  r(18,19,12,6,glass);r(19,20,10,3,slate);r(19,26,10,3,glass)
  r(19,23,10,4,whiskey);r(19,22,10,2,amber);r(20,22,8,1,gold)
  r(21,21,3,3,glass);r(21,21,3,1,white);r(25,23,3,2,tan)
  r(18,19,6,1,white);r(19,20,1,5,white);r(20,27,8,1,white)
  break
 }
 default:c.restore();return false
 }
 c.restore()
 return true
}
