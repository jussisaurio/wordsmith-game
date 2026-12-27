import {drawPants} from './pants-art.js'
import {pantsStyles} from './junction-pants.js'
import {curiosity} from './curiosity-art.js'
import {thumbnail} from './slide-art.js'
const ink='#0b102b',night='#182147',blue='#304777',steel='#5077a0',
 ice='#86bfda',silver='#bdf7ff',white='#f3ffff',wine='#512335',rust='#a34d30',
 amber='#e58a31',gold='#ffd362',cream='#fff4ae'

function brush(c,x,y){
 c.save()
 c.translate(Math.round(x),Math.round(y))
 function r(a,b,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(a),Math.round(b),w,h)
 }
 function oval(a,b,w,h,color,lean=0){
  for(let i=-h;i<=h;i++){
   const k=Math.round(w*Math.sqrt(1-i*i/(h+.15)**2))
   r(a-k+i*lean,b+i,2*k+1,1,color)
  }
 }
 function box(a,b,w,h,top,face){
  r(a,b,w,h,ink)
  r(a+1,b+1,w-2,h-2,face)
  r(a+1,b+1,w-2,1,top)
 }
 return {r,oval,box}
}

// Local coordinates are relative to the centre of one 32px tile.
export const horn={x:-6,y:-6}
export function gramophone(c,x,y,t=0,playing=false){
 const {r,oval}=brush(c,x,y)
 const edge='#241a30',wood='#89412c',oak='#c06b39',tan='#f09d53',brass='#ffd164',light='#fffbda'
 oval(0,13,15,2,'#21193477')
 for(const a of [-11,9])r(a,12,3,3,edge)
 r(-12,4,25,9,edge);r(-11,5,23,7,oak)
 r(-9,6,19,5,wood);r(-8,7,17,3,wine)
 for(let i=-6;i<=6;i+=3)r(i,7,1,3,tan)
 for(const b of [3,11]){
  r(-14,b,29,3,edge);r(-13,b+1,27,1,tan)
 }
 for(const a of [-11,10])r(a,6,2,5,brass)
 oval(-3,3,10,3,edge);oval(-3,2,8,2,steel);oval(-3,2,6,2,edge)
 r(-5,2,4,1,playing?light:brass)
 const a=t*(playing?7:2)
 r(-3+7*Math.cos(a),2+Math.sin(a),1,1,light)
 r(8,-4,6,9,edge);r(9,-3,4,7,oak);r(10,-2,2,6,brass)
 for(let i=0;i<18;i++){
  const h=2+Math.round(7*(1-i/18)**2),u=horn.x+i,v=horn.y+Math.round(i*.25)
  r(u,v-h,1,2*h+1,edge);r(u,v-h+1,1,2*h-1,wood)
  r(u,v-h+1,1,h,tan);r(u,v-h+1,1,1,brass)
 }
 for(const [w,h,color] of [[8,10,edge],[7,9,brass],[6,8,tan],[5,7,wood],[4,6,wine],[3,4,edge]]){
  oval(horn.x,horn.y,w,h,color,-.3)
 }
 r(-7,-15,5,1,light);r(-10,-14,4,1,light)
 if(playing)for(let i=0;i<2;i++){
  const u=(t*1.6+i)%2
  r(-16-u*4,-9-u*8,3,2,brass)
  r(-14-u*4,-13-u*8,1,5,brass)
 }
 c.restore()
}

// The fence follows the platform edge. Its only break is one paving tile.
export function railing(c,x,y,open){
 const edge=open?18:0
 const {r}=brush(c,x,y)
 for(const d of [-1,1]){
  const length=d>0?116:64
  for(let i=edge;i<length;i++){
   const j=i*d
   r(-9,j,31,1,night)
   r(-9,j,3,1,steel);r(-9,j,1,1,ice)
   r(-5,j,5,1,blue)
   if(i%12===0)r(-9,j,10,1,ink)
   if(i%8===0){
    r(1,j,11,3,blue);r(3,j,6,1,steel)
    r(11,j-1,4,4,ink);r(11,j-1,2,2,silver)
   }
  }
  r(0,d>0?edge:-length,3,length-edge,ink)
  r(1,d>0?edge:-length,1,length-edge,steel)
 }
 c.restore()
}

export function token(c,word,t=0,motion,subject){
 if(['EGG YOLK','YOLK','JUICE','ONION JUICE','JUICE GLASS'].includes(word)){
  const {oval,r,box}=brush(c,0,0)
  if(word.endsWith('YOLK')){
   if(word==='EGG YOLK'){
    oval(16,18,14,12,ink);oval(16,18,13,11,silver);oval(15,17,12,10,white)
    for(let i=0;i<5;i++)r(5+i*5,12+(i%2)*2,3,3,ink)
   }
   oval(16,17,10,9,ink);oval(16,17,9,8,rust);oval(16,15,8,6,amber)
   oval(14,14,6,5,gold);r(10,12,4,2,white);r(14,10,2,2,cream)
   if(word==='EGG YOLK')for(let i=0;i<7;i++){
    const y=19+(i%2)*3
    r(6+i*3,y,3,5,ink);r(6+i*3,y+1,3,4,white)
   }
  }else if(word==='JUICE GLASS'){
   for(let y=8;y<30;y++){
    const w=10-Math.floor((y-8)/7)
    r(16-w,y,2*w,1,ink);r(17-w,y,2*w-2,1,y<13?ice:y<26?amber:silver)
   }
   r(8,9,16,2,white);r(11,14,2,9,cream)
   for(let y=3;y<19;y++)r(23-Math.floor(y/3),y,2,1,wine)
   for(let i=0;i<5;i++)r(23-i,2+i,2*i+1,1,rust)
  }else{
   box(11,2,10,10,cream,ice);box(10,1,12,5,gold,rust)
   box(5,9,22,22,silver,ice);r(7,13,18,15,amber);r(7,13,18,2,gold)
   r(8,11,2,15,white);r(22,16,2,11,rust)
   if(word==='ONION JUICE'){
    oval(16,21,6,6,wine);oval(16,21,5,5,white)
    oval(16,21,3,4,rust);oval(16,21,2,3,cream);r(15,13,2,5,blue)
   }
  }
  c.restore()
  return true
 }
 if(pantsStyles[word]){drawPants(c,pantsStyles[word],t);return true}
 if(curiosity(c,word,t,brush))return true
 if(word==='CLOCK'){
  const {oval,r}=brush(c,16,16)
  for(const [w,color] of [[15,ink],[14,gold],[13,rust],[12,cream]])oval(0,0,w,w,color)
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   r(10*Math.cos(a)-1,10*Math.sin(a)-1,2,2,wine)
  }
  r(-1,-6,2,7,night)
  for(let i=0;i<=8;i++)r(-i*.58-1,-i,2,2,night)
  oval(0,0,2,2,rust)
  c.restore()
 }else if(word==='ROSE'){
  const {oval,r}=brush(c,0,0)
  const leaf='#26734c',lime='#92d956',red='#e42c41',pink='#ff7962'
  for(let i=0;i<17;i++){
   r(17-i*.46,12+i,5,3,ink)
   r(18-i*.46,12+i,3,2,leaf);r(18-i*.46,12+i,1,2,lime)
  }
  for(const [x,y,d] of [[9,17,1],[21,21,-1]]){
   oval(x,y,5,5,ink,d*.8);oval(x,y,4,4,leaf,d*.8)
   for(let i=-4;i<=3;i++)r(x+i*d,y+i,2,1,lime)
  }
  oval(19,10,10,8,ink);oval(19,10,9,7,'#a11639')
  oval(17,7,6,5,ink);oval(17,7,5,4,pink)
  oval(18,8,4,3,wine);oval(19,8,3,2,red);r(18,7,3,1,pink)
  oval(24,9,4,5,wine,.45);oval(24,9,3,4,red,.45)
  oval(16,12,6,4,wine,.8);oval(16,12,5,3,red,.8)
  r(11,9,5,2,pink);r(16,11,3,1,pink);r(23,5,3,2,pink)
  c.restore()
 }else if(word==='DYE'){
  const {r,box,oval}=brush(c,16,0)
  box(-5,2,11,7,gold,rust);r(-3,4,2,3,amber)
  box(-6,7,13,9,white,steel);box(-8,7,17,5,white,ice)
  oval(0,19,12,6,ink);oval(0,19,11,5,silver)
  box(-12,18,25,12,ice,steel)
  r(-10,17,21,10,wine);r(-9,17,18,9,'#bb1633')
  r(-8,17,14,8,'#f32936');r(-10,17,21,1,'#ff7460')
  r(-9,16,2,7,white);r(-7,15,2,2,white);r(9,20,1,5,'#ff7460')
  box(-5,16,11,12,gold,cream)
  for(let i=0;i<4;i++)r(-i,18+i*2,1+2*i,2,'#bb1633')
  oval(0,23,2,2,'#e42c41');r(-1,22,1,2,white)
  c.restore()
 }else if(word==='SPRING ONION'||word==='ONION'||word==='GLASS ONION'){
  const {oval,r}=brush(c,0,0)
  if(word==='SPRING ONION'){
   for(const slope of [.27,.63,1.08]){
    for(const outline of [true,false])for(let i=0;i<21;i++){
     const x=8+i*slope,y=22-i*(1.02-slope*.29)
     if(outline){r(x-2,y-1,5,5,ink);continue}
     r(x-1,y,3,3,i<6?'#b8da75':'#288850')
     r(x-1,y,1,2,i<6?cream:'#83e764')
    }
   }
   r(2,27,5,1,amber);r(5,27,1,4,amber)
   oval(8,24,5,5,ink);oval(8,24,4,4,ice);oval(8,23,3,4,white)
  }else{
   const glass=word==='GLASS ONION'
   const [body,shadow,light,shine]=glass?[steel,blue,ice,white]:['#ba5371',wine,'#ff9b9e',cream]
   r(12,28,8,2,glass?ice:amber);r(16,28,1,3,glass?silver:gold)
   oval(16,18,12,10,ink)
   for(let i=0;i<10;i++){
    r(13-i,2+i,6+i*2,4,ink)
    r(14-i,2+i,4+i*2,3,body)
   }
   oval(16,18,11,9,shadow);oval(15,17,10,9,body)
   for(const d of [-1,1])for(let i=0;i<20;i++){
    r(15+d*6*Math.sin(i*.165),7+i,2,1,d<0?light:shadow)
   }
   r(7,14,2,4,shine);r(9,12,2,2,shine)
   if(glass){
    for(let i=0;i<8;i++)r(9+i,22-i,3,1,ice)
    r(12,5,2,4,silver);r(14,3,3,2,white)
    r(21,23,4,1,silver);r(24,18,2,5,ice)
    r(20,9,9,1,white);r(24,5,1,9,white);r(23,8,3,3,white)
   }
  }
  c.restore()
 }else if(word==='SPRING'){
  const {oval,r}=brush(c,16,0)
  for(let i=0;i<5;i++){
   const y=5+i*5,w=10
   oval(0,y,w,4,ink);oval(0,y,w-1,3,steel)
   oval(0,y,w-3,1,ink)
   r(3-w,y+1,w*2-5,2,ice)
   r(4-w,y+1,4,2,white)
   if(i<4)r(w-3,y,3,6,silver)
  }
  c.restore()
 }else if(word==='CLOCK SPRING'){
  const {r}=brush(c,16,16)
  for(const [w,color] of [[4,ink],[3,amber],[2,gold]]){
   for(let i=0;i<=210;i++){
    const a=i*.08,d=1+i*.06
    r(d*Math.cos(a)-1,d*Math.sin(a)-1,w,w,color)
   }
  }
  r(-7,-15,6,3,gold);r(-7,-15,6,1,cream)
  c.restore()
 }else if(word==='NOTE'||word==='WINE NOTE'){
  const {r,oval}=brush(c,0,0)
  // Folded corner, inked signature and red wax seal.
  for(let y=2;y<30;y++){
   const edge=Math.min(26,17+y)
   r(5,y,edge-4,1,ink)
   if(y>2&&y<29)r(6,y,edge-6,1,y===28?gold:cream)
   if(y<10)r(19,y,y-1,1,amber)
  }
  r(9,8,7,2,blue)
  for(const [y,w] of [[13,14],[16,12],[19,8]])r(9,y,w,1,blue)
  for(let x=0;x<10;x++)r(9+x,24-2*Math.sin(x*1.6),1,2,blue)
  if(word==='WINE NOTE'){
   oval(20,12,6,6,rust);oval(20,12,5,5,cream)
   r(17,12,6,1,wine);r(17,10,6,3,wine);r(19,13,2,3,wine);r(17,15,6,1,wine)
   r(7,18,4,3,wine);r(12,21,2,2,rust)
  }
  oval(23,25,5,5,wine);oval(23,24,4,4,'#c73650')
  r(21,22,3,1,'#ff9b9e')
  c.restore()
 }else if(word==='CLOAK'){
  const {oval,r}=brush(c,16,0)
  for(let y=9;y<29;y++){
   const w=Math.round(6+(y-9)*.39)
   r(-w,y,2*w+1,1,ink)
   r(1-w,y,2*w-1,1,wine)
   for(const d of [-1,1]){
    r(d*(w-3)-1,y,4,1,'#c73650')
    r(d*(w-5)-1,y,2,1,'#ff7461')
   }
  }
  oval(0,8,9,8,ink);oval(0,8,8,7,'#e84454')
  oval(0,10,6,5,wine);oval(0,11,5,4,night)
  oval(0,15,3,2,gold);r(-1,14,2,1,cream)
  c.restore()
 }else if(word==='OIL'){
  const {oval,r}=brush(c,16,0)
  for(let i=0;i<18;i++)r(-i*.5,2+i,1+2*Math.round(i*.5),2,ink)
  oval(0,20,10,10,ink);oval(0,20,9,9,amber)
  oval(0,19,9,8,ink);oval(-2,18,6,6,night)
  r(-6,16,2,5,gold);r(-5,14,3,3,cream);r(3,24,3,2,gold)
  c.restore()
 }else if(word==='PLANTS'){
  const {r,box,oval}=brush(c,0,0)
  for(const [x,y] of [[9,25],[22,30]]){
   r(x-1,y-17,3,10,ink)
   for(const [d,h] of [[0,20],[-1,16],[1,13]]){
    const a=x+d*4,b=y-h
    oval(a,b,3,4,ink,d*-.5)
    oval(a,b,2,3,'#40a075',d*-.5)
    r(a-1,b-2,2,2,'#bdf28d')
   }
   box(x-5,y-9,11,10,gold,rust)
   r(x-4,y-6,5,5,amber);r(x-3,y-6,1,4,cream)
   box(x-7,y-11,15,5,cream,amber)
  }
  c.restore()
 }else if(word==='TROUSER PRESS'||word==='TROUSER'||word==='PANTS'){
  const {r,box,oval}=brush(c,0,0)
  const pressed=word==='TROUSER PRESS',x=pressed?11:16,w=pressed?7:10
  if(pressed){
   box(1,1,20,28,gold,rust);box(2,27,26,4,amber,wine)
   r(3,3,2,23,amber)
  }
  for(const a of [x-w,x+1]){
   box(a,8,w-1,pressed?19:22,ice,blue)
   r(a+1,9,w-4,pressed?16:19,steel)
   r(a+2,11,1,pressed?13:16,ice)
   if(word==='PANTS'){
    r(a+5,11,1,16,ice)
    for(let y=14;y<27;y+=4)r(a+1,y,w-3,1,ice)
   }
   r(a+1,pressed?24:27,w-3,1,silver)
  }
  box(x-w,2,2*w,10,ice,steel)
  r(x-1,6,2,6,blue);r(x-w+1,4,2*w-2,2,night)
  r(x-2,4,4,2,gold)
  for(const d of [-1,1])for(let i=0;i<3;i++)r(x+d*(w-2-i),7+i,1,1,ice)
  if(pressed){
   for(let i=0;i<23;i++){
    const a=20-i*.34
    r(a,5+i,8,1,ink)
    if(i>0&&i<22){r(a+1,5+i,6,1,rust);r(a+1,5+i,3,1,amber)}
   }
   for(let i=0;i<10;i++)r(20+i,17-i,2,3,ink)
   for(let i=0;i<10;i++)r(20+i,18-i,1,1,silver)
   oval(28,9,3,3,ink);oval(28,9,2,2,'#ff5844')
   oval(20,18,2,2,ink);oval(20,18,1,1,gold)
   box(4,25,19,4,gold,rust)
  }
  c.restore()
 }else if(word==='PRESS'||word==='WINEPRESS'||word==='OIL PRESS'){
  const {r,box,oval}=brush(c,0,0)
  for(const x of [3,24]){
   box(x,7,5,24,gold,rust);r(x+1,9,1,16,amber)
  }
  const age=motion?.kind==='press'?motion.elapsed:Infinity
  const working=age>=0&&age<1.15
  const stroke=working?Math.min(1,age/.43,(1.15-age)/.32):0
  const down=Math.round(5*stroke),arm=Math.round(10*Math.cos(2*Math.PI*stroke))
  box(13,1+down,6,18,white,steel)
  for(let y=4;y<17;y+=3){r(14,y+down,2,1,ice);r(16,y-1+down,2,1,silver)}
  r(16-Math.abs(arm),2+down,1+2*Math.abs(arm),3,ink)
  r(16-Math.abs(arm),3+down,1+2*Math.abs(arm),1,silver)
  for(const x of [16-arm,16+arm]){oval(x,3+down,2,2,ink);oval(x,3+down,1,1,gold)}
  box(1,7,30,6,gold,rust);r(3,9,26,1,amber)
  for(const x of [5,26])r(x,9,2,2,cream)
  if(working&&!motion.operation&&age<.46){
   const h=Math.max(1,3-Math.floor(down/2))
   oval(16,24-h,5+Math.floor(down/2),h,ink)
   oval(16,24-h,4+Math.floor(down/2),h-1,'#adbd37')
  }
  box(8,16+down,16,4,silver,blue)
  if(!working&&word==='OIL PRESS'){
   for(let y=0;y<6;y++)r(16-Math.floor(y/2),17+y,1+2*Math.floor(y/2),1,ink)
   oval(16,23,4,3,ink);oval(16,23,3,2,gold);r(14,22,1,2,white)
   r(5,9,2,18,silver);r(25,9,2,18,silver)
  }
  if(!working&&word==='WINEPRESS'){
   for(const x of [10,15,20]){
    oval(x,20,3,3,ink);oval(x,20,2,2,'#9b4dbb');r(x-1,19,1,1,'#ffd7fd')
   }
   box(6,21,20,6,gold,rust)
   for(let x=8;x<25;x+=4)r(x,22,2,4,amber)
  }
  box(1,25,30,4,silver,steel)
  r(1,23,2,3,ink);r(29,23,2,3,ink)
  if(working&&age>.3&&!motion.operation?.pieces&&!motion.operation?.bounce){
   const pool=Math.round(12*Math.min(1,(age-.3)/.27,(1.15-age)/.18))
   oval(16,25,pool,2,ink);r(16-pool,24,2*pool,1,gold)
   for(const side of [-1,1]){
    const x=16+side*10,y=27+Math.round(9*((age-.3)*3%1))
    oval(x,y,2,3,ink);r(x-1,y-1,2,2,amber);r(x-1,y-2,1,1,cream)
   }
  }
  c.restore()
 }else if(word==='OLIVE'){
  const {r,oval}=brush(c,0,0)
  for(let i=5;i<23;i++)r(4+i,28-i,2,3,ink)
  for(let i=5;i<23;i++)r(4+i,29-i,1,1,cream)
  oval(15,18,6,5,ink,.45);oval(15,18,5,4,'#53631f',.45)
  oval(15,17,5,3,'#adbd37',.45)
  oval(12,16,2,2,'#da352a');r(16,15,2,1,cream)
  c.restore()
 }else if(word==='ROSE OIL'||word==='ROSE WINE'){
  const {r,box,oval}=brush(c,0,0)
  const perfume=word==='ROSE OIL'
  const w=perfume?11:7,y=perfume?20:16
  box(12,2,9,y,gold,wine)
  if(perfume)box(9,4,15,7,white,'#e76089')
  oval(16,y,w,7,ink);oval(16,y,w-1,6,'#ef7491')
  r(16-w,y,w*2+1,14-(y-16),ink);r(17-w,y,w*2-1,29-y,'#ac224c')
  r(18-w,y-1,2,27-y,cream)
  box(12,y-1,10,9,amber,cream)
  oval(16,y+2,3,2,wine);r(16,y,2,3,'#ff4962');r(17,y+4,3,1,'#447435')
  c.restore()
 }else if(word==='OLIVE OIL'){
  const {r,box,oval}=brush(c,0,0)
  box(12,1,8,6,gold,rust);box(11,5,10,10,cream,'#659343')
  r(13,6,2,8,silver)
  oval(16,18,9,8,ink);oval(16,18,8,7,'#92bf50')
  r(7,18,19,11,ink);r(8,18,17,10,'#659343')
  box(8,27,17,4,'#92bf50','#456637')
  r(9,15,15,12,amber);r(9,15,13,11,gold)
  r(11,17,11,8,cream);oval(16,21,3,3,'#698421',.5)
  r(14,19,2,2,'#da352a');r(10,14,1,9,white)
  c.restore()
 }else if(word==='PLATE'||word==='GLASS PLATE'){
  const {oval,r}=brush(c,16,16)
  const glass=word==='GLASS PLATE'
  oval(0,2,15,9,ink);oval(0,2,14,8,glass?steel:ice)
  oval(0,0,15,9,ink);oval(0,0,14,8,glass?silver:white)
  oval(0,0,12,7,glass?ice:gold);oval(0,0,11,6,glass?steel:white)
  oval(0,0,9,5,glass?blue:ice);oval(0,1,8,4,glass?steel:silver)
  r(-9,-5,6,1,white);r(7,5,4,1,white)
  if(glass)for(let i=0;i<8;i++)r(1-i,i-3,3,1,silver)
  c.restore()
 }else if(word==='PLATE GLASS'||word==='SLIDE'){
  const {box,r,oval}=brush(c,0,0)
  if(word==='SLIDE'){
   box(1,4,30,24,gold,rust);box(4,7,24,18,white,'#cdcdcd')
   thumbnail(c,subject,6,10)
   for(const a of [2,28])for(const b of [5,25])r(a,b,2,2,cream)
  }else{
   box(4,2,24,28,white,steel);box(5,3,21,25,silver,'#92dfff80')
   for(let i=0;i<16;i++){
    r(7+i,20-i,1,4,silver);r(7+i,26-i,1,1,white)
   }
   r(6,4,1,22,silver);r(6,26,19,1,ice)
  }
  c.restore()
 }else if(word==='WINE'||word==='ONION WINE'){
  const {box,r,oval}=brush(c,16,0)
  box(-3,1,7,13,gold,wine);box(-4,2,9,4,cream,amber)
  oval(0,16,7,7,ink);r(-7,16,15,15,ink)
  oval(0,16,6,6,wine);r(-6,16,13,14,wine)
  r(-4,13,2,15,'#bf4058');r(-4,13,1,4,cream)
  r(-6,18,13,8,gold);r(-5,19,10,6,cream);oval(0,22,3,2,wine)
  if(word==='ONION WINE'){
   oval(0,22,5,5,ink);oval(0,22,4,4,'#bc5274')
   r(-1,17,2,7,white);r(-3,20,1,4,cream)
   for(let i=0;i<6;i++)r(5+i,8-i,3,2,'#90cb57')
   r(4,1,2,8,'#518330')
  }
  c.restore()
 }else if(word==='WINEGLASS'||word==='GLASS'){
  const {r,oval}=brush(c,16,0)
  const stem=word==='WINEGLASS'
  if(stem){
   oval(0,28,8,3,ink);oval(0,28,7,2,ice)
   r(-2,14,5,14,ink);r(-1,14,3,14,ice);r(-1,15,1,13,white)
   oval(0,11,9,8,ink);oval(0,11,8,7,ice)
  }else{
   oval(0,25,9,4,ink);oval(0,25,8,3,ice)
  }
  const top=stem?5:7,h=stem?7:19
  r(-9,top,19,h,ink);r(-8,top,17,h,ice);r(-6,top,11,h,steel)
  oval(0,top,9,4,ink);oval(0,top,8,3,silver);oval(0,top,6,2,blue)
  r(-6,top+3,2,h-1,white);r(5,top+3,1,h-2,silver)
  c.restore()
 }else return false
 return true
}
