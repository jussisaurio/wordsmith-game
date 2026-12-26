// North is always the lane. The open front of each house looks onto its garden.
const night='#201832',wood='#834035',brown='#522634',red='#aa3840',umber='#422438'
const sun='#ffca6c',pale='#fff2ba',gold='#d97a41',green='#27685d'
const layers=new Map()
function brushes(c){
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
 function glow(x,y,rad,col){
  const g=c.createRadialGradient(x,y,0,x,y,rad)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  r(x-rad,y-rad,2*rad,2*rad,g)
 }
 function trim(x,y,w,h,top,face){
  r(x,y,w,h,night);r(x+1,y+1,w-2,h-2,face)
  r(x+1,y+1,w-2,2,top);r(x+1,y+h-3,w-2,2,'#22142d55')
 }
 function oval(x,y,a,b,col){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/((b+.2)**2)))
   r(x-k,y+i,2*k+1,1,col)
  }
 }
 return {r,glow,trim,oval}
}
const lamps=inn=>inn?[[42,41],[204,41],[276,41],[434,42],[22,166],[458,134]]:[[48,41],[204,41],[276,41],[22,134],[458,166]]
function paint(c,inn){
 const {r,glow,trim,oval}=brushes(c)
 let seed=inn?617:197
 const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 const pick=a=>a[rnd(a.length)]
 r(0,0,480,320,'#29474a')
 for(let j=6;j<10;j++)for(let i=0;i<15;i++){
  const x=i*32,y=j*32
  r(x+1,y+1,31,31,pick(['#37725a','#3e785b','#336a56','#427b59']))
  r(x+1,y+1,31,1,'#e1dd8130')
  for(let k=0;k<34;k++){
   const xx=x+rnd(31),yy=y+rnd(31)
   const leaf=pick(['#51935d','#386450','#72a35c','#256055'])
   r(xx,yy,rnd(4)+1,1,leaf)
   if(!rnd(4)){r(xx,yy-2,1,2,leaf);r(xx+2,yy-1,1,1,leaf)}
  }
 }
 function paving(x,y){
  for(const [d,color] of [[0,'#1c3740'],[1,'#64505a'],[3,'#9b806f'],[4,'#b09880']]){
   const w=30-2*d
   r(x+d+4,y+d,w-8,w,color);r(x+d,y+d+4,w,w-8,color)
  }
  r(x+6,y+4,18,1,'#e1bd89');r(x+3,y+8,1,12,'#d4ab81')
  for(let i=0;i<8;i++)r(x+6+rnd(15),y+5+rnd(19),2+rnd(4),1,pick(['#886a6360','#fff3ae68']))
 }
 for(let y=192;y<256;y+=32)paving(225+rnd(2),y+rnd(3))
 function leaves(x,y,size){
  for(const color of ['#131831','#193749','#215445','#377448','#5a9750','#8ebb57']){
   for(let j=0;j<25;j++){
    const a=rnd(629)/100,b=rnd(size+1)
    const X=x+Math.sin(a)*b,Y=y+Math.cos(a)*b*.7
    r(X-2,Y,5,3,color);r(X,Y-1,2,5,color)
   }
   size=Math.floor(size*.87);y-=3
  }
  for(let j=0;j<5;j++)r(x+rnd(13)-6,y+rnd(6),3,1,'#c7ce61')
 }
 for(let i=0;i<95;i++){
  const x=34+rnd(408),y=201+rnd(90)
  if(x>221&&x<259)continue
  r(x,y,1,4,'#97bd58')
  r(x-1,y,3,2,pick(['#ed956e','#eeb351','#b7b2fc','#ffcf9f']))
  r(x,y,1,1,pale)
 }
 for(let x=0;x<500;x+=16)leaves(x,314+rnd(14),17+rnd(10))
 for(const x of [7,472])for(let y=24;y<315;y+=23)leaves(x,y,17+rnd(6))
 // Distinct surfaces retain the same 32-pixel seams.
 for(let j=2;j<=5;j++)for(let i=1;i<=13;i++){
  const x=i*32,y=j*32
  r(x,y,32,32,inn?'#542638':'#6d403c')
  if(inn){
   for(let k=0;k<4;k++){
    const yy=y+k*8
    r(x+1,yy+1,31,7,pick(['#ab583c','#bc6844','#aa5139','#b65c39']))
    r(x+1,yy+1,30,1,'#df8750')
    for(let n=0;n<6;n++)r(x+2+rnd(21),yy+2+rnd(5),1+rnd(9),1,pick(['#72232f55','#ffd37333']))
   }
   for(const a of [3,28])for(const b of [3,27])r(x+a,y+b,1,1,brown)
  }else{
   r(x+1,y+1,31,31,'#894b45')
   r(x+1,y+1,30,29,(i+j)%2?'#b96547':'#c97651')
   r(x+2,y+2,28,1,'#f4af69')
   r(x+2,y+3,1,25,'#d68a5c')
   for(let n=0;n<15;n++)r(x+3+rnd(22),y+3+rnd(25),1+rnd(4),1,pick(['#78425430','#f6c88545']))
   r(x+1,y+1,3,3,wood);r(x+29,y+27,2,3,wood)
  }
 }
 if(inn){
  // Woven rugs with staggered lozenges and hand-knotted fringe.
  for(const x of [73,265]){
   const y=95,w=144
   for(let j=2;j<64;j+=3){r(x-4,y+j,5,1,sun);r(x+w-1,y+j,5,1,sun)}
   for(const [d,col] of [[0,brown],[2,'#923448'],[4,'#e47a4f'],[5,'#863044'],[10,'#672740'],[11,'#aa4047']])r(x+d,y+d,w-2*d,64-2*d,col)
   for(let i=8;i<w-7;i+=8)for(const j of [7,56])r(x+i,y+j,3,1,sun)
   for(let i=0;i<3;i++)for(let j=-15;j<=15;j++){
    const a=15-Math.abs(j)
    r(x+32+i*40-a,y+32+j,2*a+1,1,'#792b43')
    if(a>3)r(x+32+i*40-a+4,y+32+j,2*a-7,1,'#bf5444')
    if(a>9)r(x+32+i*40-a+10,y+32+j,2*a-19,1,'#da784b')
   }
   for(let i=22;i<w-10;i+=32)r(x+i,y+2,1,60,'#2c163026')
   r(x+3,128,w-6,1,'#2c163026')
  }
 }
 r(28,0,425,65,brown)
 for(let y=2;y<64;y+=9)for(let x=20+(y%2)*11;x<452;x+=22){
  r(x,y,21,8,pick(inn?['#713134','#833c39','#763333']:['#a24e3b','#954237','#c05f41']))
  r(x+1,y,19,1,'#ea875b77')
 }
 for(const y of [0,54])trim(25,y,430,11,gold,wood)
 r(32,64,416,6,'#28102d55');r(32,70,416,3,'#29132d26')
 for(const x of [34,192,264,427])trim(x,0,18,65,gold,brown)
 // Stone path leading through the open door.
 r(220,0,40,65,'#304f3f')
 for(let j=0;j<2;j++)paving(225,1+j*32)
 for(const x of [211,257]){
  trim(x,0,12,65,gold,wood)
  for(const y of [3,48])trim(x-2,y,16,9,sun,brass)
 }
 for(const y of [55,60])trim(220,y,41,6,gold,wood)
 glow(240,1,48,'#ffec9488')
 for(const x of [12,448]){
  const open=inn?x===448:x===12
  const stop=open?159:192
  for(let y=0;y<stop;y+=32){
   trim(x,y,20,32,wood,brown)
   trim(x+6,y+3,8,26,gold,wood)
  }
  for(const y of [1,stop-12])trim(x-2,y,24,12,gold,wood)
  if(open){
   const edge=inn?448:0
   paving(edge+1,161)
   r(edge,158,32,2,night)
  }
 }
 // The front beam is flush with the ground, like a porch sill.
 trim(14,185,452,8,gold,wood);r(36,193,403,4,'#1d173754')
 for(let x=34;x<448;x+=32)r(x,189,2,2,sun)
 function window(x){
  trim(x,4,56,52,gold,wood)
  r(x+4,8,48,42,'#eb8650')
  r(x+4,19,48,30,'#ffc460')
  oval(x+34,24,8,8,'#fff5b4')
  for(let i=0;i<13;i++){
   const h=7+rnd(14)
   for(let k=0;k<h;k++){
    const w=Math.min(4,Math.floor(k/3))
    r(x+7+i*3-w,48-h+k,2*w+1,1,'#8e4a43')
   }
  }
  trim(x+26,7,5,43,gold,wood);trim(x+4,25,48,5,gold,wood)
  for(const d of [0,1])for(let k=0;k<8;k++){
   const w=4+Math.abs(5-k)*2
   r(x+(d?54-w:2),7+k*5,w,5,inn?red:green)
   r(x+(d?55-w:w),7+k*5,2,5,inn?'#ee624d':'#49aa87')
   if(k===5)r(x+(d?53-w:2),7+k*5,w+1,2,sun)
  }
  trim(x-3,48,62,8,sun,wood)
  for(let i=0;i<68;i++){
   for(const d of [0,1])r(x+8-i*.44+d*22,66+i,17,1,'rgba(255,212,105,'+(.105-i*.0015)+')')
  }
  glow(x+27,37,65,'#ffce6c50')
 }
 window(127);if(inn)window(302)
 function bookcase(x){
  trim(x,6,54,51,gold,night)
  for(const y of [29,51]){
   for(let i=x+3;i<x+46;){
    const w=4+rnd(4),h=10+rnd(8)
    r(i,y-h,w,h,pick([red,'#745081','#2b7973','#7c9a65','#c1793b']))
    r(i+1,y-h+1,w-2,1,sun);r(i,y-3,w,1,gold);i+=w+1
   }
   trim(x+1,y,52,5,gold,wood)
  }
 }
 if(inn){
  bookcase(369)
  trim(52,5,71,58,wood,night)
  for(let j=0;j<6;j++)for(let i=0;i<5;i++)trim(53+i*14,7+j*9,14,9,'#bb8060',pick(['#844c47','#694148','#75504d']))
  trim(60,22,55,35,brown,night);trim(46,8,82,10,sun,wood)
  oval(87,31,24,13,night);trim(49,54,78,10,'#b9815d','#6d444b')
 }else{
  // Wooden shelves with dowelled racks, lidded crocks and copper pans.
  for(const y of [30,51]){
   for(let i=0;i<5;i++){
    const x=65+12*i,col=pick(['#418173','#a44e42','#395375'])
    oval(x,y-7,5,7,night);oval(x,y-7,4,6,col)
    r(x-4,y-8,8,4,cream);r(x-3,y-14,6,3,gold);r(x-3,y-10,1,6,pale)
   }
   trim(55,y,69,6,gold,wood)
  }
  for(const x of [294,310,429]){
   r(x,5,3,18,brown);oval(x,27,8,10,night);oval(x,26,7,9,wood);oval(x,25,6,7,gold)
   r(x-5,21,2,7,sun);r(x,34,2,2,pale)
  }
  // Bread oven with sandstone voussoirs and an iron flue.
  trim(339,-4,58,27,'#b17f65','#63424a')
  for(const y of [2,10])trim(337,y,62,5,'#95604c','#492636')
  oval(368,56,48,45,night);oval(368,55,46,43,'#a24d39')
  trim(320,52,96,39,gold,wood)
  for(let j=0;j<8;j++){
   const a=j<5?[21,12,6,3,1][j]:1
   for(let i=a;i<95-a;i+=16){
    trim(320+i,16+j*9,Math.min(16,95-i-a),9,'#ed9961',pick(['#a6533d','#c36542','#a75336']))
   }
  }
  oval(368,54,34,29,umber)
  for(let i=0;i<13;i++){
   const a=i*Math.PI/12
   const x=368+Math.cos(a)*30,y=54-24*Math.sin(a)
   trim(x-6,y-6,13,13,'#f1bf7f',i%2?'#c08c62':'#af7550')
  }
  for(const x of [332,392])for(const y of [59,69])trim(x,y,13,11,'#e9b880','#b17d52')
  oval(368,55,24,20,night);r(344,54,49,26,night)
  r(349,72,38,5,'#4e2c34')
  trim(318,78,100,14,'#dc9c65','#844e42')
  trim(326,90,84,6,gold,brown)
  r(323,96,90,4,'#3114314a')
  // Worktable top left clear for ingredients.
  r(94,117,102,15,'#2d122856')
  for(const x of [99,184])trim(x,114,6,15,gold,wood)
  trim(95,94,98,30,sun,brown)
  for(let i=0;i<4;i++){
   r(97,96+i*6,94,5,'#bb764c');r(97,96+i*6,94,1,'#f5b268')
   for(let j=0;j<8;j++)r(100+rnd(80),97+i*6+rnd(3),6,1,'#8d4a3c78')
  }
  for(const x of [98,188])for(const y of [97,116])r(x,y,2,2,wood)
 }
 for(const [x,y] of lamps(inn)){
  r(x-3,y-13,6,19,night);trim(x-6,y-10,13,14,gold,wood)
  r(x-4,y-7,9,9,'#ff923f');r(x-2,y-7,5,8,pale)
  trim(x-7,y+2,15,6,sun,brown)
 }
 const shade=c.createRadialGradient(240,138,101,240,138,294)
 shade.addColorStop(0,'#20162e00');shade.addColorStop(1,'#1a123577');r(0,0,480,320,shade)
}
const brass='#a15a36',cream='#f3c687'
export function interior(c,room,t,lit){
 const inn=room==='inn'
 if(!layers.has(room)){
  const canvas=document.createElement('canvas')
  canvas.width=480;canvas.height=320
  paint(canvas.getContext('2d'),inn)
  layers.set(room,canvas)
 }
 c.drawImage(layers.get(room),0,0)
 const {r,glow,oval}=brushes(c)
 for(const [x,y] of lamps(inn))glow(x,y-4,38+2*Math.sin(t*7+x),'#ffb84f66')
 if(lit){
  const x=368,y=76
  glow(x,y-6,96,'#ff722f72')
  oval(x,y-4,20,4,'#fa5c23')
  for(let i=-4;i<=4;i++){
   const h=8+Math.round(6*Math.sin(t*9+i*53))+10-Math.abs(i)*2
   const a=x+i*4
   for(let j=0;j<h;j++){
    const b=a+Math.round(Math.sin(j*.33+t*6+i)*j*.12)
    r(b-2,y-j,4,1,j<h*.36?'#fff885':j<h*.7?'#ffaf20':'#ff5025')
   }
   const dy=(t*12+Math.abs(i*13))%22
   if(dy>12)r(a,y-dy,1,2,sun)
  }
 }
 for(let i=0;i<16;i++){
  const x=42+(i*91)%401+Math.cos(t+i)*4,y=212+(i*47)%74+Math.sin(t*1.1+i)*6
  if(Math.sin(t+i*13)>.15){r(x,y,1,1,pale);glow(x,y,5,'#ffed795e')}
 }
}
