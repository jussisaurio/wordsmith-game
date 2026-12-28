import {pixelGrid} from './pixel-grid.js'
import {reef,tide} from './venice-reef.js'
import {homes} from './venice-houses.js'
import {districts} from './venice-streets.js'
import {furniture} from './venice-furniture.js'
import {tools} from './works-art.js'
import {type} from './serif-type.js'
import {rooms} from './venice-map.js'
import {rescueMosaic} from './venice-gallery.js'

const ink='#201934',deep='#14304b',blue='#244867',jade='#287e84',mint='#84e1cb',
 wine='#712941',red='#bc3c45',bronze='#a65539',amber='#ed9846',gold='#ffd979',ivory='#fff4bf',
 shade='#1b113449'
const cache=new Map()

function scenery(c,room){
 const {r,oval,line,glow}=tools(c)
 const baths=room==='baths',bridge=room==='bridge',exits=rooms[room]
 let seed=873
 const roll=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
 function band(x,y,w,colors){
  colors.forEach((color,j)=>r(x,y+j,w,1,color))
 }
 function gem(x,y,a,color){
  for(let i=-a;i<=a;i++){const w=a-Math.abs(i);r(x-w,y+i,2*w+1,1,color)}
 }
 function lantern(x,y){
  r(x-1,y-12,3,7,ink);gem(x,y-6,5,ink);gem(x,y+5,4,ink)
  r(x-5,y-5,11,11,ink);r(x-4,y-4,9,9,amber);r(x-3,y-3,6,7,gold)
  r(x-2,y-2,3,6,ivory);r(x-6,y-6,13,1,gold);r(x-4,y+6,9,1,amber)
  glow(x,y,30,'#ff912db0');glow(x,y,10,'#fff686b0')
 }
 function water(y){
  for(const [h,color] of [[0,jade],[5,'#22617b'],[22,'#214664'],[58,deep]])r(0,y+h,480,320-y-h,color)
  for(let i=0;i<740;i++){
   const x=roll(480),h=y+roll(320-y)
   r(x,h,3+roll(17),1+roll(2),['#10294d55','#38959966','#8afcef4b'][roll(3)])
  }
 }
 function skyline(){
  r(0,0,480,84,'#1c4963')
  glow(253,93,213,'#51ffe4')
  for(let x=0;x<480;x+=6){
   const h=12+roll(35)
   r(x,84-h,6,h,'#276179');r(x+1,80-h,2,7,'#276179')
   if(roll(2))r(x+2,91-h,1,2,gold)
  }
  for(const [x,y,a] of [[79,32,14],[104,47,10],[315,45,11],[347,27,19],[375,47,10]]){
   r(x-2,y-a-8,5,10,deep);gem(x,y-a-9,2,gold)
   for(const [w,col] of [[a+1,deep],[a,mint],[a-2,jade],[a>>1,mint],[(a>>1)-1,jade]])oval(x,y,w,a,col)
   r(x,y-a,1,a,'#e1ebaa')
   r(x-a,y,a*2+1,82-y,deep)
   band(x-a-2,y,a*2+5,[gold,bronze,ink])
   for(let i=x-a+2;i<x+a;i+=5){
    r(i,y+3,3,15,blue);r(i,y+5,1,8,amber)
   }
  }
  for(let x=-8;x<480;){
   const w=17+roll(23),y=51+roll(18),face=['#633954','#2e465d','#784452'][roll(3)]
   r(x,y,w,84-y,face);r(x+w-4,y,4,84-y,shade)
   r(x+w-8,y-6,3,6,ink);band(x-1,y,w+2,[amber,bronze,ink])
   for(let j=y+5;j<81;j+=10)for(let i=x+3;i<x+w-3;i+=6){
    r(i,j,4,7,ink);if(roll(3))r(i+1,j+1,2,5,roll(2)?amber:gold)
   }
   x+=w
  }
  water(84)
  for(let x=0;x<480;x+=6)for(let j=0;j<12;j++)
   r(x+roll(5),85+roll(35),1+roll(6),1,roll(4)?'#16224980':'#ffd58477')
  for(const [col,base] of [[blue,12],[deep,5],[ink,-3]])for(let x=0;x<480;){
   const w=5+roll(14),h=base+roll(13)+Math.max(0,46-Math.min(x,480-x)/3)
   r(x,0,w,Math.round(h),col)
   const k=1+roll(4)
   for(let j=0;j<w/2;j++){
    r(x+j,h+j*k,w-2*j,k,col)
    if(j)r(x+j,h+j*k,1,k,'#80e6df33')
   }
   x+=w
  }
  if(room==='quay'){
   glow(152,49,62,'#46ffeeba')
   for(let x=135;x<169;x++){
    r(x,0,1,88,roll(4)?'#65d5c7':'#b2fae4')
    r(x,roll(74),1,12,ivory)
   }
   for(let i=0;i<38;i++)oval(126+roll(52),84+roll(9),4+roll(6),1+roll(4),roll(2)?mint:'#caffef')
  }
 }
 function column(x){
  const body=baths?jade:'#a96658',edge=baths?mint:'#e3a577'
  r(x-7,50,15,78,ink);r(x-6,50,11,78,body);r(x-5,50,4,78,edge);r(x-5,50,1,78,ivory)
  for(const y of [55,63,113,119,124])band(x-9,y,19,[ink,gold,bronze,ink])
  for(const i of [-9,9]){gem(x+i,57,4,ink);gem(x+i,56,3,gold);gem(x+i,56,1,bronze)}
  lantern(x,79)
 }
 function arcade(){
  for(let x=48;x<480;x+=96){
   for(let i=-48;i<48;i++){
    const h=14+Math.round(52*(1-Math.sqrt(1-(i/48)**2))+.28*Math.abs(i))
    r(x+i,0,1,h+1,baths?jade:wine)
    band(x+i,h,1,[ink,amber,gold,bronze,ink,ink])
   }
   for(let i=-32;i<48;i+=16){gem(x+i,7,5,ink);gem(x+i,7,3,gold);gem(x+i,7,1,jade)}
  }
  for(let x=0;x<=480;x+=96){
   column(x)
  }
 }
 function furnace(){
  // Firebrick dome, working floor and racks of cooling Venetian glass.
  r(0,0,480,128,'#46283c')
  for(let y=0;y<129;y+=10)for(let x=(y%20?-12:0);x<480;x+=24){
   r(x,y,23,9,roll(2)?'#673441':'#743b3e');r(x+1,y,21,1,'#975044')
  }
  for(const x of [19,164,293,462])column(x)
  for(const y of [41,79,115]){
   for(let x=307;x<450;x+=21){
    const glass=[mint,'#81d1f6','#b793da','#70dfa4',amber][roll(5)]
    const size=5+roll(4)
    oval(x,y-size-2,size,size,ink);oval(x,y-size-2,size-1,size-1,glass)
    r(x-3,y-2*size-9,7,10,ink);r(x-2,y-2*size-9,5,12,glass)
    r(x-4,y-2*size-10,9,3,glass);r(x-2,y-2*size-8,1,size+5,ivory)
    r(x-4,y-1,9,1,glass)
   }
   band(296,y,162,[ink,gold,bronze,wine,ink])
  }
  for(let x=71;x<=113;x+=7)r(x,0,6,66,x%2?bronze:ink)
  for(const [w,col] of [[64,ink],[61,bronze],[56,wine],[50,bronze],[42,ink],[33,red],[26,amber],[17,gold]]){
   oval(92,88,w,w,col);r(92-w,88,2*w+1,36,col)
  }
  for(let j=0;j<14;j++){
   const a=j*Math.PI/13
   line(92+42*Math.cos(a),88-42*Math.sin(a),92+61*Math.cos(a),88-61*Math.sin(a),2,ink)
  }
  for(let i=0;i<18;i++)band(48+roll(77),106+roll(12),9,[ivory,amber])
  r(24,118,136,9,ink);band(24,118,136,[gold,amber,bronze])
  glow(92,95,90,'#ff732478')
  for(let j=0;j<3;j++)line(96+j*10,109,155+j*8,126,2,ink)
 }
 function paving(x,y){
  const colors=bridge?['#718198','#788ba1','#8893a1']:
   room==='glassworks'?['#925654','#935c5d','#9e6257']:baths?['#579b9b','#639f9e','#60959a']:['#a67a72','#ab7f76','#a17a76']
  r(x,y,32,32,baths?'#336273':'#6d4353')
  const h=16
  for(let j=0;j<32;j+=h){
   r(x+1,y+j+1,31,h-1,colors[roll(3)])
   r(x+1,y+j+1,31,1,'#fff9c44d');r(x+1,y+j+1,1,h-1,'#fff9c42d')
   for(let i=0;i<6;i++)r(x+2+roll(23),y+j+2+roll(h-3),1+roll(7),1,i%2?'#ffde9329':'#34183924')
  }
  if(baths){
   for(let i=0;i<15;i++)for(let d of [-1,1])r(x+16+d*i,y+1+i,1,30-2*i,'#ffecbb13')
   gem(x+16,y+16,3,shade);gem(x+16,y+16,2,mint)
  }
 }
 function mooring(x,y){
  r(x-5,y-36,11,38,ink)
  for(let i=0;i<9;i++){
   r(x-4+i,y-35,1,35,ivory)
   for(let j=0;j<3;j++)r(x-4+i,y-31+10*j-Math.floor(i/2),1,5,red)
  }
  r(x+1,y-35,4,35,shade);band(x-6,y-38,13,[ink,gold,amber,bronze,ink])
  gem(x,y-41,4,ink);gem(x,y-41,3,amber)
  oval(x,y+3,8,2,'#83fff188')
 }
 skyline()
 homes(c,room)
 if(bridge)rescueMosaic(c)
 if(baths)arcade()
 if(baths){
  for(const x of [33,157]){
   r(x,5,3,44,ink);r(x+1,6,1,44,gold)
   for(let y=10;y<49;y+=5)r(x-1,y,5,1,bronze)
  }
  for(const [d,color] of [ink,gold,bronze,ink,deep].entries())r(22+d,42+d,149-2*d,33-2*d,color)
  for(const [row,title] of ['ONE','LENGTH'].entries()){
   const letters=[...title].map(ch=>type[ch]??['....'])
   let x=97-Math.floor(letters.reduce((w,g)=>w+g[0].length+2,-2)/2)
   for(const glyph of letters){
    glyph.forEach((bits,j)=>[...bits].forEach((bit,i)=>{
     if(bit==='#')r(x+i,48+12*row+j,1,1,ivory)
    }))
    x+=glyph[0].length+2
   }
  }
  for(const x of [36,156])gem(x,58,4,gold)
 }
 if(room==='glassworks')furnace()
 if(bridge||room==='quay'){
  for(const x of [17,463]){
   column(x)
   r(x-14,0,29,55,ink)
   for(const a of [-8,0,8]){
    r(x+a-3,0,6,53,bronze);r(x+a-3,0,1,53,amber)
   }
  }
 }
 if(exits.N){
  for(const [a,col] of [[28,ink],[26,amber],[24,bronze],[21,ink],[18,deep]]){
   oval(240,60,a,a,col)
   r(240-a,60,a*2+1,7,col)
  }
  gem(240,34,6,ink);gem(240,34,4,gold)
  r(218,65,44,63,ink)
  for(let j=65;j<128;j+=6)band(220,j,40,[ivory,amber,'#ba7663','#945751',wine,ink])
  for(const x of [214,266]){r(x-3,64,7,64,ink);r(x-2,64,3,64,bronze);lantern(x,64)}
 }
 const pieces=districts[room],submerged=new Set()
 for(const [kind,x,y,w=1,h=1] of pieces)if(kind==='canal'){
  for(let i=0;i<w;i++)for(let j=0;j<h;j++)submerged.add((y+j)*15+x+i)
 }
 for(let i=1;i<=13;i++)for(let j=4;j<=8;j++){
  const n=j*15+i,x=i*32,y=j*32
  if(submerged.has(n)){
   if(!submerged.has(n-15)){
    band(x,y,32,[gold,bronze,wine,ink,deep,blue,deep,ink,mint])
    r(x+1,y+2,1,6,ink);r(x+3,y+4,11,1,blue)
   }
   for(const side of [-1,1])if(i+side>0&&i+side<14&&!submerged.has(n+side)){
    const u=x+(side<0?0:28)
    r(u,y,4,32,ink);r(u+1,y,2,32,bronze);r(u+1,y,1,32,amber)
   }
   continue
  }
  paving(x,y)
  if(j===4||submerged.has(n-15))band(x,y-3,32,[ivory,amber,bronze])
  if(j===8){
   r(x,288,32,11,ink);r(x,288,31,9,blue)
   band(x,287,32,[bronze,ink,shade]);r(x,298,23,1,mint)
  }
  const path=j===5&&(i===7||i<7&&exits.W||i>7&&exits.E)||
    i===7&&(j<=5&&exits.N||j>=5&&exits.S)
  if(path){
   r(x,y,32,32,'#ffce845a')
   for(let z=0;z<18;z++)r(x+roll(28),y+roll(31),1+roll(4),1,z%2?shade:'#fff6bf70')
  }
 }
 reef(c,room,roll)
 if(exits.S)paving(224,288)
 if(exits.W)paving(0,160)
 if(exits.E)paving(448,160)
 for(const [kind,i,j,a=1,b=1] of pieces){
  const x=i*32,y=j*32,w=a*32,h=b*32
  if(kind==='canal')continue
  if(kind==='planter'){
   oval(x+16,y+27,15,4,shade)
   oval(x+16,y+20,11,9,ink);oval(x+16,y+20,9,8,bronze)
   band(x+3,y+14,26,[ink,gold,amber,bronze,ink])
   for(let k=0;k<12;k++){
    const u=x+5+roll(22),v=y+1+roll(13)
    line(x+15,y+14,u,v,3,k%2?jade:'#164756')
    line(u,v,u,v-3,3,k%2?mint:'#f17a69')
    line(u,v,u+3,v-2,2,k%2?mint:'#f17a69')
    r(u,v-3,2,2,ivory)
   }
  }else if(kind==='bench'){
   r(x+3,y+9,w-6,21,shade)
   for(const u of [x+6,x+w-10]){r(u,y+4,5,24,ink);r(u+1,y+4,2,21,bronze);gem(u+2,y+4,3,gold)}
   for(const v of [6,11,18,22])band(x+4,y+v,w-8,[ink,amber,bronze,wine,ink])
  }else if(kind==='dominoes')furniture(c,kind,x,y,w,h)
 }

 for(const x of [15,465]){
   for(const y of [142,219]){
    r(x-3,y,7,18,ink);r(x-1,y,2,17,bronze)
    band(x===15?12:448,y+12,20,[amber,bronze,ink,ink])
    lantern(x,y-4)
   }
 }
 for(const x of exits.S?[22,206,274,458]:[22,458])mooring(x,314)
 for(const x of [48,432])glow(x,161,96,'#ffb04e30')
 for(const x of [0,480])for(const y of [0,320])glow(x,y,140,'#21103166')
}

export function veniceGround(c,room,t=0){
 if(!cache.has(room)){
  const layer=new OffscreenCanvas(480,320)
  scenery(pixelGrid(layer),room)
  cache.set(room,layer)
 }
 c.drawImage(cache.get(room),0,0)
 const {r}=tools(c)
 for(let i=0;i<45;i++){
  const x=(i*41+Math.round(4*Math.sin(i+t*2)))%480
  if(x>30&&x<450&&(x<195||x>285))r(x,302+i%17,2+i%8,1,'#93ffdb99')
 }
 if(room==='glassworks')for(let j=0;j<15;j++){
  const h=(j*31+Math.floor(t*33))%50
  r(66+(j*13)%49+Math.round(Math.sin(j+t*4)*3),112-h,2,5,j%2?gold:ivory)
 }
 tide(c,t,room)
 if(room==='quay')for(let i=0;i<22;i++)r(135+i*7%34,(i*17+Math.floor(t*75))%80,1,7,'#f1ffffaa')
}

export function ceiling(c,t,width){
 const {r,oval}=tools(c)
 for(let i=0;i<6;i++){
  const x=(t*14+width*.3+i*37)%(width+40)-20,y=9+(i*7)%17+Math.sin(i+t)*2
  oval(x,y,7,3,deep)
  for(let h=0;h<5;h++)r(x-11+h,y-3+h/2,1,7-h,deep)
  r(x+3,y-1,1,1,gold)
 }
 for(let x=0;x<width;x+=3)r(x,27+2*Math.sin(x/12+t*2),3,1,'#93ffdb99')
}
