// Orthographic sets at 1 logical pixel per texel. Keep the terrain deterministic
// across visits. Only the water, motes and glints are painted on later frames.
const cache=new Map()
const ink='#271e31', oak='#864332', honey='#df833b', tan='#f7b755', cream='#fff2bf'
const goldColor='#d8863b',amberColor='#ffa432'
const leaves=['#132c38','#204343','#32604a','#56834b','#8eaa4c','#ccd45d']
const roses=['#942c46','#d54447','#fc7960','#ffbe82']
function brush(c){
 function r(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h))
 }
 function glow(x,y,d,color){
  const g=c.createRadialGradient(x,y,0,x,y,d)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  r(x-d,y-d,d*2,d*2,g)
 }
 function box(x,y,w,h,top,face){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,face)
  r(x+1,y+1,w-2,1,top);r(x+1,y+2,1,h-4,top)
  r(x+2,y+h-3,w-4,2,'#170f242f')
 }
 function oval(x,y,rx,ry,col){
  for(let n=-ry;n<=ry;n++){
   const w=Math.round(rx*Math.sqrt(1-(n/(ry+.35))**2))
   r(x-w,y+n,w*2+1,1,col)
  }
 }
 function line(x,y,endX,endY,color,k=1){
  const n=Math.max(Math.abs(endX-x),Math.abs(endY-y),1)
  for(let j=0;j<=n;j++)r(x+(endX-x)*j/n,y+(endY-y)*j/n,k,k,color)
 }
 return {r,glow,box,oval,line}
}
export function valleyBrushes(c,seed){
 const rand=n=>{seed=seed*16807%2147483647;return Math.floor(n*seed/2147483647)}
 const pick=arr=>arr[rand(arr.length)]
 const {r,box,oval,glow,line}=brush(c)
 function tuft(x,y,light=false){
  const low=light?'#78853e':'#547246',hi=light?'#dcd769':'#a2af51'
  r(x-1,y,6,1,low);r(x,y-2,1,2,low);r(x+3,y-3,1,3,low)
  r(x,y-3,1,2,hi);r(x+3,y-4,1,2,hi)
 }
 function flower(x,y,palette){
  r(x,y,2,3,leaves[1]);r(x-2,y+2,3,1,leaves[3])
  r(x-1,y,4,2,palette[0]);r(x-1,y-1,4,2,palette[1]);r(x,y-2,2,4,palette[2])
  r(x,y-1,1,1,cream)
 }
 function field(){
  r(0,0,480,320,'#607e42')
  for(let x=0;x<480;x+=32)for(let y=0;y<320;y+=32){
   r(x+1,y+1,31,31,pick(['#7d9d4c','#85a44d','#82a14e','#829e4a']))
   r(x+1,y+1,31,1,'#bfd0586c')
   for(let j=0;j<20;j++){
    const a=x+rand(31),b=y+rand(31)
    r(a,b,1+rand(5),1,pick(['#637f4742','#47533644','#e8dd6266']))
    if(!rand(5))tuft(a,b,true)
   }
  }
  for(let i=0;i<180;i++){
   const x=rand(480),y=rand(320)
   r(x,y,1,1,pick(['#fdd982','#f7b982','#ffefc0']))
  }
 }
 function cobble(x,y,w=32,h=32){
  r(x,y,w,h,'#8e624e')
  for(let k=0;k<h;k+=8){
   let u=0
   while(u<w){
    let a=(k%16===0&&u===0)?7:12+rand(7)
    if(u+a+6>w)a=w-u
    const base=pick(['#c38b63','#ce9767','#c6996d','#bd886a','#d29b6b'])
    r(x+u+1,y+k+1,a-1,7,base)
    r(x+u+2,y+k+1,a-3,1,'#f3bf7d')
    r(x+u+1,y+k+2,1,4,'#e1ac75')
    r(x+u+2,y+k+7,a-3,1,'#ac7656')
    if(a>=8)r(x+u+2+rand(a-6),y+k+2+rand(4),3,1,'#9b694939')
    u+=a
   }
  }
 }
 function shrub(x,y,sz,depth=0){
  // Scalloped volumes with a lit upper-left edge.
  const pal=leaves
  oval(x,y,sz,sz*.68|0,pal[0])
  for(let i=0;i<16;i++){
   const a=6.28*i/16,xx=x+sz*.72*Math.cos(a),yy=y+sz*.45*Math.sin(a)-2
   oval(xx,yy,sz*.38|0,sz*.28|0,pal[0])
  }
  for(let j=1;j<=4;j++){
   const radius=sz*(1-j*.1)
   const level=Math.max(1,j-depth)
   for(let i=0;i<32;i++){
    const a=rand(628)/100,d=radius*Math.sqrt(rand(100)/100)
    const xx=x+d*Math.cos(a)-j*.12*sz,yy=y+d*Math.sin(a)*.67-j*.105*sz
    const z=rand(4)+2
    r(xx-2,yy-1,z+2,3,pal[level]);r(xx,yy-3,z,3,pal[level])
    if(i>22)r(xx-1,yy-2,3,1,pal[level+1])
   }
  }
  for(let i=0;i<sz;i++){
   const xx=x+rand(sz+3)-sz*.95,yy=y-sz*.34-rand(sz*.46)
   r(xx,yy,2+rand(2),1,pal[5-depth])
  }
 }
 function hedge(x,y,s){
  shrub(x,y,s)
  for(let j=0;j<7;j++)flower(x+rand(s*1.3)-s*.8,y-rand(s*.8),j%3?roses:['#9f8050','#fff2bc','#faf2ce'])
 }
 function rail(x,y,n){
  for(let j=0;j<n;j++){
   const u=x+j*16
   box(u,y+4,18,6,tan,oak);box(u,y+12,18,5,honey,oak)
   box(u,y,6,20,honey,'#7b4131');r(u+1,y-1,4,3,tan);r(u+2,y-2,2,1,cream)
  }
 }
 function pennants(x,y,w,sag){
  for(let i=0;i<w;i++){
   const j=y+sag*Math.sin(Math.PI*i/w)
   r(x+i,j,1,1,ink)
   if(i%14===5){
    const col=pick(['#d34148','#ebb953','#299589','#f1e4af'])
    for(let k=0;k<8;k++)r(x+i-4+(k>>1),j+1+k,8-(k>>1)*2,1,col)
    r(x+i-3,j+1,6,1,'#fff2ad77')
   }
  }
 }
 function lantern(x,y){
  box(x-3,y-8,7,16,honey,'#754033')
  box(x-5,y-7,11,11,tan,'#a95032')
  r(x-3,y-5,7,6,amberColor);r(x-2,y-5,3,6,cream)
  box(x-6,y-9,13,4,tan,oak)
  glow(x,y,23,'#ffb24360')
 }
 return {rand,pick,tuft,field,cobble,shrub,hedge,rail,pennants,lantern}
}
function landscape(c,room,wet){
 const {r,box,oval,glow,line}=brush(c)
 const market=room==='square',orchard=room==='orchard'
 const {rand,pick,tuft,field,cobble,shrub,hedge,rail,pennants,lantern}=valleyBrushes(c,{square:189,orchard:827,island:652}[room])
 function appleTree(){
  // Trunk and the short branch that supports the honeycomb.
  oval(126,115,41,12,'#29363440');oval(111,118,17,5,'#35213661')
  for(const [x,y,a,b,w] of [[105,105,73,55,7],[105,86,142,45,6],[103,102,100,51,10],[101,89,121,86,4]]){
   line(x,y,a,b,ink,w+3);line(x+1,y+1,a+1,b+1,oak,w);line(x+2,y+1,a+2,b+1,honey,2)
  }
  for(let i=0;i<50;i++){
   const xx=103+Math.round(3*Math.sin(i/11)),y=73+i
   const w=10+Math.max(0,i-42)*2
   r(xx-(w>>1),y,w+2,1,ink);r(xx-(w>>1)+1,y,w,1,'#633339')
   r(xx-(w>>1)+1,y,4,1,'#b06035');r(xx-(w>>1)+1,y,1,1,goldColor)
  }
  line(120,87,120,99,ink)
  for(const [x,y,s] of [[105,41,44],[71,57,33],[143,53,35],[96,50,31],[128,33,33],[86,27,29]])shrub(x,y,s)
  for(const [x,y] of [[67,42],[84,59],[94,32],[114,47],[134,28],[150,55],[53,57],[124,66],[146,39],[74,16]]){
   oval(x+2,y,6,6,'#162a3060');r(x-7,y-5,4,2,leaves[3]);r(x-8,y-6,3,2,leaves[4])
   oval(x,y,4,4,'#63273b');oval(x,y-1,3,3,'#da3735');r(x-2,y-3,2,2,'#ffab60')
   r(x,y-6,1,3,ink);r(x+1,y-6,3,2,leaves[4])
  }
 }
 function orchardSet(){
  field()
  // The garden path approaches from below, then winds out to the east.
  for(let y=5;y<10;y++)for(let x=7;x<15;x++){
   if(x!==7&&y!==5)continue
   const xx=x*32,yy=y*32
   r(xx,yy,32,32,'#996d43')
   r(xx+1,yy+1,31,31,'#d7ad64')
   for(let k=0;k<54;k++)r(xx+rand(31),yy+rand(31),1+rand(3),1,pick(['#b78450','#ecc977','#dfba6e']))
   for(let k=0;k<20;k++){
    const i=rand(32)
    if(x>7||!rand(2))r(xx+i,yy,2,rand(4),leaves[4])
    if(x>7)r(xx+i,yy+29+rand(3),2,3,leaves[3])
    else{
     r(xx,yy+i,rand(4),3,leaves[3])
     if(y!==5)r(xx+29+rand(3),yy+i,3,3,leaves[4])
    }
   }
  }
  for(let y=0;y<2;y++)for(let i=0;i<16;i++)shrub(i*32+rand(12),y*23+14,21+rand(8),1-y)
  for(let y=0;y<327;y+=20){
   shrub(8,y,18+rand(6))
   if(y<148||y>202)shrub(471,y,17+rand(5))
  }
  rail(165,40,18)
  for(let x=169;x<456;x+=22)hedge(x,57,9+rand(5))
  for(let x=0;x<480;x+=21)if(x<205||x>273)shrub(x,308,22+rand(6))
  for(let y=80;y<280;y+=22){
   if(y<154||y>196)hedge(464,y,12)
   hedge(18,y,13)
  }
  appleTree()
  for(const [x,y] of [[415,94],[48,229],[211,37],[345,283]]){
   for(let i=0;i<75;i++){
    const a=rand(627)/100,d=rand(60)
    oval(x+d*Math.cos(a),y+d*.72*Math.sin(a),rand(7)+1,rand(4)+1,'#12283916')
   }
  }
 }
 function stall(x,w,color,trim){
  box(x,0,w,64,oak,'#633139')
  for(let i=8;i<w-10;i+=16){
   box(x+i,18,14,24,tan,'#a45234')
   r(x+i+2,20,10,19,'#ffb953')
   r(x+i+3,22,9,7,'#fff594')
   r(x+i+6,21,2,18,oak)
   glow(x+i+6,32,26,'#ff9b5033')
  }
  box(x+3,40,w-6,23,honey,'#884130')
  for(let i=6;i<w-10;i+=9)box(x+i,45,9,16,honey,'#80402a')
  for(let i=10;i<w-9;i+=7){
   oval(x+i,41,4,3,ink)
   oval(x+i,40,4,3,pick([tan,'#f49b4e','#a6b550','#b84130']))
   r(x+i-2,38,3,1,cream)
  }
  box(x+2,43,w-4,5,tan,oak)
  box(x,0,w,8,honey,'#5d2739')
  for(let n=0;n<w/10;n++){
   const a=x+n*10
   const fabric=n%2?'#f8d592':color
   r(a,6,10,17,fabric)
   r(a,21,10,4,ink);r(a+2,24,6,2,ink)
   r(a,20,10,3,n%2?'#d89d60':trim)
   r(a+2,22,6,3,n%2?'#d89d60':trim)
   r(a,17,10,2,'#ffce766b');r(a,6,10,3,'#4e15303e')
   r(a,6,1,15,'#6c2f3650')
  }
 }
 function building(x,bake){
  box(x,0,81,64,tan,'#d99b60')
  for(const a of [1,37,73])box(x+a,12,8,51,honey,'#663038')
  for(const a of [11,49]){
   box(x+a,28,21,23,oak,'#672e36');r(x+a+3,31,15,17,amberColor)
   r(x+a+3,31,15,9,'#ffdf86');r(x+a+9,31,2,17,oak);r(x+a+3,39,15,2,oak)
   box(x+a-2,49,25,6,tan,oak)
   glow(x+a+10,38,21,'#ffaa3566')
  }
  for(const a of [0,6,12,18])for(let i=0;i<8;i++){
   const x0=x+i*10
   const color=bake?pick(['#95343a','#bb4430','#b04f37']):pick(['#384261','#4b5175','#405f75'])
   r(x0,a,11,8,ink);r(x0+1,a,9,6,color);r(x0+1,a+5,9,1,'#ffcd6d75')
  }
  box(x,55,81,9,honey,oak)
  const sx=x+(bake?1:51)
  for(const u of [5,23])r(sx+u,18,2,13,ink)
  box(sx,24,30,22,tan,'#633a3d')
  if(bake){
   oval(sx+15,35,10,5,honey);oval(sx+15,34,10,4,tan)
   for(let k=9;k<23;k+=5)line(sx+k,32,sx+k-2,35,cream,2)
  }else{
   oval(sx+14,35,7,7,cream);oval(sx+17,32,6,6,'#633a3d')
   r(sx+20,33,3,1,tan);r(sx+21,32,1,3,tan)
  }
 }
 function square(){
  for(let i=0;i<15;i++)for(let j=0;j<10;j++)cobble(i*32,j*32)
  for(let i=0;i<15;i++)for(let j=0;j<10;j++){
   if(j===5||i===7&&j<5)r(i*32,j*32,32,32,'#ffce7248')
  }
  for(let i=0;i<25;i++){
   const x=rand(480),y=rand(320)
   for(let n=0;n<6;n++)r(x+rand(12),y+rand(5),rand(5)+1,1,'#73544758')
  }
  for(const x of [0,448])for(let y=48;y<320;y+=27){
   if(y>140&&y<217)continue
   box(x,y,32,30,honey,'#6c3a39')
   for(let n=0;n<4;n++)box(x+(x===0?0:12),y+n*7,20,8,'#647892','#383753')
  }
  for(let j=0;j<10;j++)r(32,64+j*2,411-3*j,2,'#382038'+(74-j*7).toString(16).padStart(2,'0'))
  for(let j=0;j<8;j++){
   r(32+2*j,66,2,84-j,'#442034'+(68-j*8).toString(16).padStart(2,'0'))
   r(32+2*j,192,2,96-j,'#442034'+(68-j*8).toString(16).padStart(2,'0'))
  }
  for(let j=0;j<75;j++){
   const x=32+rand(408),y=278+rand(17)
   oval(x,y,rand(8)+2,rand(6)+1,'#48232b1b')
   if(!rand(3))tuft(x,y)
  }
  for(let x=0;x<480;x+=26){
   box(x,289,28,32,honey,oak)
   hedge(x,305+rand(8),13+rand(7))
  }
  r(0,63,224,6,'#42213945');r(256,63,224,6,'#42213945')
  stall(79,70,'#ce4536','#9f3340')
  stall(149,70,'#36917e','#246364')
  stall(260,70,'#537da1','#39486b')
  stall(330,70,'#dc623c','#9c342e')
  building(0,false);building(399,true)
  pennants(210,5,57,9)
  for(const x of [17,465]){
   for(const y of [76,108,136,221,248,277])hedge(x,y,14)
   for(const y of [145,210])lantern(x,y)
  }
  for(const x of [222,258])lantern(x,47)
  // Two-tier fountain and copper finial. Walkable right up to its lip.
  oval(243,175,48,18,'#38192c55')
  for(const [y,xr,yr,col] of [[169,47,21,ink],[168,46,20,'#53465a'],[162,47,21,ink],[161,46,20,'#ebc48a'],[162,44,18,'#ae8264'],[162,41,16,'#603e43'],[163,40,15,wet?'#286279':'#382938'],[164,38,13,wet?'#428e9a':'#523846']])oval(240,y,xr,yr,col)
  for(let i=0;i<18;i++){
   const a=i/18*Math.PI*2
   line(240+41*Math.cos(a),162+16*Math.sin(a),240+45*Math.cos(a),161+20*Math.sin(a),'#75514d')
  }
  for(const [y,xr,yr,col] of [[164,15,6,wet?'#29506a':'#392733'],[161,13,5,'#664559'],[159,13,5,'#e1b77a']])oval(240,y,xr,yr,col)
  box(232,133,16,28,tan,'#916957');r(234,135,4,23,'#edc28a')
  oval(240,136,19,7,ink);oval(240,134,19,7,'#b67c56');oval(240,131,21,7,'#f1cc89')
  oval(240,131,18,5,wet?'#367895':'#4b3340')
  box(237,114,7,19,honey,oak)
  oval(240,114,7,7,ink);oval(240,113,6,6,honey);oval(238,111,3,3,cream)
 }
 function wedding(){
  field()
  for(let x=0;x<480;x+=16){
   for(const y of [0,290]){
    r(x,y,16,30,'#1b4758')
    r(x,y+3,16,23,'#256581')
    for(let i=0;i<10;i++)r(x+rand(16),y+rand(23),rand(6)+1,1,'#6dc1bc6c')
   }
   hedge(x,34+rand(4),14)
   hedge(x,301+rand(5),13)
  }
  for(let y=0;y<320;y+=12)for(const x of [0,448]){
   r(x,y,32,12,'#275884')
   for(let i=0;i<8;i++)r(x+rand(28),y+rand(12),5,1,'#569aae')
   if(y>20&&y<300&&(x||y<135||y>203))shrub(x+17,y,12)
  }
  for(let x=0;x<150;x+=17)hedge(x+34,51,13)
  for(let x=300;x<435;x+=17)hedge(x,51,13)
  for(let x=0;x<32;x+=8)box(x,158,9,36,tan,oak)
  for(let x=1;x<7;x++)cobble(x*32,160)
  // Wedding aisle, embroidered carpet and scattered petals.
  r(219,85,42,197,'#42233c78')
  r(220,84,40,196,'#ae3953')
  r(225,85,30,195,'#c74459')
  for(const x of [222,256]){
   r(x,84,2,196,tan)
   for(let i=0;i<15;i++){r(x+1,90+i*13,1,5,cream);r(x,92+i*13,3,1,cream)}
  }
  for(let i=0;i<36;i++){
   const y=86+i*5
   for(const x of [227,250]){
    r(x,y,2,2,'#e37161')
    r(x+1,y+1,1,1,'#f9be70')
   }
  }
  for(let i=0;i<20;i++)r(221+2*i,280,1,3+rand(4),cream)
  for(let i=0;i<155;i++)r(183+rand(110),93+rand(184),2,1,pick(['#ffd9a8','#ee8575','#fff9d1']))
  for(const x of [1,449])for(const y of [70,201]){
   box(x,y,30,78,honey,oak);r(x+1,y+1,28,70,'#e6b889');r(x+4,y+1,23,66,'#fff4c2')
   for(let j=0;j<3;j++){
    oval(x+14,y+11+j*21,8,8,'#ce8372');oval(x+14,y+10+j*21,7,7,'#fffadc')
    oval(x+14,y+10+j*21,5,5,'#f0d7b4')
    r(x+24,y+6+j*21,1,11,oak)
   }
  }
  for(const x of [209,271]){
   oval(x+3,119,15,5,'#3932416b')
   box(x-6,65,13,55,oak,'#884631');r(x-4,67,3,50,honey)
   box(x-9,108,19,15,tan,oak);box(x-11,105,23,6,cream,honey)
   for(let y=62;y<108;y+=13)line(x-6,y,x+5,y+5,cream,3)
   hedge(x-3,113,9)
  }
  for(let x=204;x<279;x+=9){
   const y=43+Math.round(.016*(240-x)**2)
   hedge(x,y+5,11)
   if(x%2)oval(x,y+12,3,3,cream)
  }
  pennants(32,12,170,25);pennants(278,12,170,25)
  for(const x of [192,288]){
   r(x-1,0,2,46,ink)
   for(const y of [22,44])lantern(x,y)
  }
 }
 if(market)square()
 else if(orchard)orchardSet()
 else wedding()
 glow(90,40,260,'#ffbf6426')
 glow(440,300,220,'#39255230')
}
export function valley(c,room,t=0,wet=true){
 const key=room==='square'&&!wet?'square-dry':room
 if(!cache.has(key)){
  const layer=new OffscreenCanvas(480,320)
  landscape(layer.getContext('2d'),room,wet)
  cache.set(key,layer)
 }
 c.drawImage(cache.get(key),0,0)
 const {r,glow}=brush(c)
 if(room==='square'&&wet){
  for(let j=0;j<6;j++){
   const a=j/6*Math.PI*2
   for(let i=0;i<=26;i++){
    const u=i/26
    r(239+Math.cos(a)*(18+13*u),130+Math.sin(a)*(5+7*u)+34*u*u-4*u,2,2,i===Math.floor((t*32+j*5)%27)?cream:'#90eee2ae')
   }
   r(237+31*Math.cos(a),164+Math.sin(a)*12,6,1,'#d5fff2')
  }
 }
 if(room==='island'){
  for(let j=0;j<32;j++)r((j*91+9*t)%480,j%2?7+j%11:312+j%6,4,1,'#bef4ea')
 }
 for(let i=0;i<14;i++){
  const x=29+i*32+7*Math.sin(t*.7+i),y=47+(i*91+20*Math.cos(i*.5+t*.6))%226
  if(Math.sin(t*1.1+i)>0){glow(x,y,5,'#ffe1824a');r(x,y,1,1,'#fff2aaa4')}
 }
}
