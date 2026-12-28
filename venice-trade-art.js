import {pixelGrid} from './pixel-grid.js'
import {tools} from './works-art.js'
import {districts} from './venice-streets.js'
import {furniture} from './venice-furniture.js'

const ink='#201934',wine='#702c49',red='#c44142',coral='#f67453',copper='#b35d39',
 gold='#ffd477',cream='#fff0c4',navy='#183551',sea='#24697a',teal='#348e91',
 mint='#87ded0',ice='#d9fff1'

// Wet mosaic around the starting blocks, with an inlaid wave at the water's edge.
function mosaic({r,oval},x,y){
 r(x,y,32,32,'#377782')
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const u=x+i*8,v=y+j*8,light=(i<2)===(j<2)
  r(u+1,v+1,7,7,light?'#76b5af':'#6aacaa')
  r(u+1,v+1,7,1,'#a4d5bb')
  r(u+1,v+2,1,6,'#89bfb0')
 }
 for(const i of [1,30])for(const j of [1,30])oval(x+i,y+j,2,2,sea)
 r(x+15,y+15,3,3,'#b3d5bb')
}
function brick({r},x,y){
 r(x,y,32,32,'#562e40')
 for(let i=0;i<4;i++){
  const u=x+16*(i%2),v=y+16*(i>>1)
  for(let j=0;j<2;j++){
   const h=i===1||i===2,a=u+(h?0:j*8),b=v+(h?j*8:0),w=h?15:7
   r(a+1,b+1,w,h?7:15,['#904948','#944e46','#9d544c','#ab5f4e'][(a/8+b/4+x/32)%4])
   r(a+1,b+1,w,1,'#c47b58')
   r(a+3,b+4,3,1,'#6a354655')
  }
 }
}
function terrace(c,room,brush){
 const {r,line,oval,glow}=brush,bath=room==='baths'
 const pieces=districts[room],water=new Set()
 for(const [kind,x,y,w=1,h=1] of pieces)if(kind==='canal'){
  for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)water.add(j*15+i)
 }
 const land=(x,y)=>y>=4&&y<=8&&x>=1&&x<=13&&!water.has(y*15+x)
 for(let j=4;j<=8;j++)for(let i=1;i<=13;i++){
  if(!land(i,j))continue
  const x=i*32,y=j*32
  if(bath&&j===4&&i>=9)continue
  if(bath)mosaic(brush,x,y)
  else brick(brush,x,y)
  if(!land(i,j+1)){
   r(x,y+32,32,11,ink)
   for(let u=x;u<x+32;u+=16){
    r(u+1,y+32,15,7,bath?sea:wine);r(u+1,y+32,15,2,bath?mint:copper)
    r(u+3,y+40,11,1,bath?teal:'#865057')
   }
  }
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(land(i+dx,j+dy)||j===5&&i===(bath?13:1)&&dx||j===4&&i===7&&dy===-1)continue
   const band=(k,d,w,h,col)=>{
    const a=dx+dy>0?32-d-h:d
    if(dx)r(x+a,y+k,h,w,col)
    else r(x+k,y+a,w,h,col)
   }
   band(0,0,32,6,bath?navy:ink)
   band(0,1,32,1,bath?cream:gold)
   for(let k=0;k<32;k+=8){
    band(k,2,7,3,bath?teal:copper)
    band(k,2,3,2,bath?mint:gold)
    band(k+3,3,3,2,bath?cream:wine)
   }
  }
 }
 if(bath){
  // Timber footbridge where the baths narrow to meet the quay.
  for(let x=352;x<480;x+=8){
   r(x,160,8,32,ink);r(x+1,161,7,30,'#ae6541');r(x+1,161,2,30,'#d8925e')
   r(x+4,165+x%3,1,15,copper)
   for(const y of [162,188])r(x+3,y,2,2,wine)
  }
  for(const y of [157,189]){
   r(352,y,128,5,ink);r(352,y+1,128,2,cream)
   for(let x=356;x<480;x+=32){
    r(x-3,y-5,7,11,ink);r(x-2,y-4,5,8,sea);r(x-1,y-4,2,8,mint)
    oval(x,y-5,4,2,ink);oval(x,y-6,3,1,gold)
   }
  }
  // One of the steward’s arms surfaces below the gangway.
  for(const [size,col] of [[10,ink],[8,wine],[6,red],[3,coral]]){
   for(let i=0;i<82;i++){
    const a=i/82*Math.PI*1.6,k=Math.floor(size*(1-i/82*.72))
    oval(417+21*Math.sin(a)-Math.floor((10-size)/3),275-Math.round(i*.79),k,k,col)
   }
  }
  for(let j=0;j<4;j++){
   const u=422+5*j,v=275-j*6
   oval(u,v,3,3,wine);oval(u,v,2,2,'#ffb478')
  }
  oval(417,279,18,2,sea);r(399,279,12,1,mint);r(425,280,9,1,ice)
  // Towels hang over the slatted bench.
  for(const [x,col] of [[299,red],[315,sea]]){
   r(x,131,13,22,ink);r(x+1,132,11,20,col);r(x+2,132,2,19,'#ffffff50')
   for(const y of [133,147,150])r(x+1,y,11,1,cream)
  }
 }else{
  // Radiating firebrick under the furnace mouth.
  for(let a=61;a>0;a-=10){
   for(let j=0;j<=a;j++){
    const k=Math.round(Math.sqrt(a*a-j*j))
    r(92-k,128+j,2*k+1,1,j===a?ink:['#863943','#a74336'][(a-1)/10%2])
   }
   for(let j=0;j<=14;j++){
    const theta=Math.PI*j/14,dx=Math.cos(theta),dy=Math.sin(theta)
    line(92+dx*a,128+dy*a,92+dx*(a-10),128+dy*(a-10),1,wine)
   }
  }
  // Slate plinths under the glass displays.
  for(const [x,y] of [[128,224],[320,192]]){
   r(x,y,96,32,ink);r(x+2,y+2,92,28,'#5d4354')
   for(let i=4;i<92;i+=8){
    r(x+i,y+2,2,2,gold);r(x+i,y+28,2,2,copper)
   }
  }
  c.save();c.beginPath();c.rect(290,224,61,31);c.clip()
  glow(335,242,43,'#ffb7628a');c.restore()
  glow(92,128,92,'#ff912db0')
  for(const [kind,i,j,w=1,h=1] of pieces)if(kind!=='canal'&&kind!=='rack')furniture(c,kind,i*32,j*32,w*32,h*32)
  mirrorBench(brush)
  // Two low trays of coloured glass rods flank a single raised velvet stand.
  for(const x of [288,352]){
   r(x,142,32,15,ink);r(x+1,144,30,10,copper)
   for(let i=0;i<4;i++){
    r(x+3,143+3*i,26,2,[coral,gold,mint,'#be99ed'][i])
    r(x+4,143+3*i,9,1,cream)
   }
   for(const u of [x+6,x+23])r(u,142,3,14,wine)
  }
  r(319,129,34,30,ink);r(321,131,30,25,wine)
  r(320,154,32,3,copper);r(320,153,32,1,gold)
 }
}

// A pivoting oval in a gilded yoke, above the silvering bench.
function mirrorBench({r,oval,line}){
 // Copper silvering bath under the thermometer.
 r(192,134,32,25,ink);r(193,135,30,22,copper)
 r(194,136,28,15,navy);r(195,137,26,12,'#719dbb')
 for(const x of [198,213])line(x,145,x+5,139,2,ice)
 r(193,152,30,2,gold)
 for(const x of [177,211]){
  r(x-2,100,5,27,ink);r(x-1,102,2,24,copper)
  oval(x,101,4,4,ink);oval(x,101,3,3,gold);oval(x,101,1,1,wine)
 }
 r(175,124,39,5,ink);r(177,125,35,2,gold)
 for(const x of [195,209]){
  r(x-2,129,5,6,ink);r(x-1,129,2,5,copper)
 }
 for(const [a,b,col] of [[16,23,ink],[15,22,copper],[14,21,gold],[12,19,wine],[11,18,navy],[10,17,'#70a6be'],[9,15,'#afd6de']]){
  oval(194,101,a,b,col)
 }
 for(const [x,y] of [[185,101],[185,106],[189,113]]){
  line(x,y,x+13,y-14,2,ice)
 }
 for(const side of [-1,1]){
  for(const y of [83,119]){
   const x=194+side*9
   oval(x,y,5,4,ink);oval(x,y,4,3,copper);oval(x,y-1,3,2,gold)
   oval(x+side,y,1,1,wine)
  }
  for(const x of [194+side*4,194+side*7])line(194,81,x,74,3,gold)
 }
 oval(194,76,4,6,ink);oval(194,76,3,5,gold);oval(194,76,2,3,teal);r(193,74,2,2,ice)
 // Two stout feet and a dark pad to work on.
 for(const x of [194,217]){
  r(x,147,5,12,ink);r(x+1,148,2,9,copper);r(x+1,156,3,1,gold)
 }
 r(192,134,32,19,ink);r(193,135,30,15,copper)
 r(194,136,28,12,navy);r(193,149,30,2,gold)
}

// A many-armed steward carries the race placard above the bathers.
function steward(c,{r,oval,line}){
 // Leave the original suspended placard visible between the arms.
 c.save();c.beginPath();c.rect(0,0,200,42);c.clip()
 for(const [a,b,col] of [[43,38,ink],[40,36,wine],[38,32,red],[34,28,coral]])oval(96,38,a,b,col)
 oval(81,19,10,5,'#ffb779');oval(95,14,4,2,cream)
 for(const side of [-1,1]){
  const x=96+side*15
  oval(x,34,14,12,ink);oval(x,34,12,11,cream)
  oval(x+3,36,6,6,navy);oval(x+5,33,2,2,ice)
  line(x-7,24-side*2,x+7,24+side*2,3,wine)
 }
 c.restore()
 for(const side of [-1,1]){
  const X=d=>96+side*d
  // Curled arms wrap the ends of the hanging placard.
  for(const [size,col] of [[10,ink],[8,wine],[6,red],[3,coral]]){
   for(let j=0;j<=68;j++){
    const a=j/68*Math.PI*1.65
    oval(X(71+21*Math.sin(a)),52-19*Math.cos(a)-Math.floor((10-size)/3),size,size,col)
   }
   for(let j=0;j<=39;j++)oval(X(37+j),32+5*Math.sin(j/14),size,size,col)
  }
  for(const d of [51,61,71,81]){
   oval(X(d),36+5*Math.sin((d-31)/14),3,3,wine)
   oval(X(d),35+5*Math.sin((d-31)/14),2,2,'#ffbf90')
  }
 }
 // Scalloped shells on the spectator ledge.
 for(let x=14;x<126;x+=39){
  for(const [a,col] of [[7,ink],[5,wine],[4,coral],[2,'#ffc081']]){
   for(let i=-2;i<=2;i++){
    const angle=i*.51
    for(let j=0;j<20;j++){
     const radius=Math.min(a,2+Math.floor(j/3))
     oval(x+Math.sin(angle)*j,124-Math.cos(angle)*j,radius,radius,col)
    }
   }
  }
  oval(x,125,18,6,ink);oval(x,123,17,5,coral);oval(x,122,15,3,wine)
  oval(x,119,6,6,ink);oval(x,119,5,5,mint);oval(x-1,117,3,3,ice)
 }
 r(0,128,128,7,ink);r(0,128,128,2,cream);r(0,130,128,2,copper)
}

// Coils of furnace-hot glass suspended from the rafters.
const coil=i=>[305+i,46+18*Math.sin(i/17)]
function serpent({r,oval,line,glow}){
 for(let i=14;i<142;i+=52){
  const [x,y]=coil(i)
  for(let j=0;j<y;j+=5){
   r(x-2,j,5,7,ink);r(x-1,j+1,3,4,gold);r(x,j+2,1,2,wine)
  }
 }
 for(let i=152;i>=0;i-=2){
  const [x,y]=coil(i),a=2+Math.round(11*(1-i/152))
  if(i%8===0){
   line(x,y,x+8,y-a-8,5,ink);line(x+1,y,x+9,y-a-7,3,coral)
   oval(x+10,y-a-6,2,2,gold)
  }
  for(const [d,col] of [[0,ink],[1,sea],[2,teal],[3,mint]])oval(x,y,a-d+2,a-d+2,col)
  oval(x+1,y,Math.max(1,a-2),Math.max(1,a-2),i%8?teal:sea)
  r(x,y+a-1,2,2,gold)
  r(x-1,y-a+1,3,2,ice)
 }
 for(const [x,y] of [[313,17],[327,28]]){
  line(301,42,x,y,7,ink);line(302,42,x+1,y,5,coral);line(303,42,x+2,y,2,gold)
 }
 for(const [x,y,a,b] of [[304,47,18,16],[295,59,19,9]]){
  oval(x,y,a,b,ink);oval(x,y,a-2,b-2,teal);oval(x-1,y-2,a-4,b-4,mint)
 }
 oval(299,45,7,8,ink);oval(299,45,5,6,gold);oval(297,47,2,4,ink);r(296,43,2,2,ice)
 line(308,35,294,40,3,sea);r(282,56,4,3,sea)
 line(279,62,307,58,2,ink)
 for(let i=0;i<5;i++)r(285+4*i,62-i,2,3,cream)
 glow(300,45,43,'#64fff74a')
}
const layers=new Map()
export function tradeArt(c,room,t=0){
 if(room!=='baths'&&room!=='glassworks')return
 if(!layers.has(room)){
  const layer=new OffscreenCanvas(480,320),ctx=pixelGrid(layer),brush=tools(ctx)
  terrace(ctx,room,brush)
  if(room==='baths')steward(ctx,brush)
  else serpent(brush)
  layers.set(room,layer)
 }
 c.drawImage(layers.get(room),0,0)
 const {r,oval,glow}=tools(c)
 if(room==='glassworks'){
  // A glint runs from the dragon's eye down the blown glass.
  for(let i=0;i<3;i++){
   const n=(t*35+i*60)%180
   if(n>150)continue
   const [x,y]=coil(n)
   glow(x,y,12,'#8effec88')
   r(x-2,y,5,1,ice);r(x,y-2,1,5,ice)
  }
 }else{
  for(const x of [14,53,92])glow(x,118,15,'#99ffe56e')
  if(t%4>3.84)for(const x of [81,111]){
   oval(x,34,12,9,coral)
   r(x-10,35,20,2,wine)
  }
 }
}
