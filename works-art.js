import {pixelLight} from './pixel-light.js'
import {type} from './serif-type.js'
import {signalLamp} from './signal-art.js'
const ink='#171428',iron='#343047',slate='#55536a',steel='#8e9198',shine='#ded8bb',
      oak='#773e32',rust='#a45a39',copper='#d88540',gold='#ffc661',light='#fff2ae',
      claret='#742635',red='#bc4234',scarlet='#f37040',pine='#164044',jade='#28726b',mint='#60af8b'

export function tools(c){
 function r(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/(b+.2)**2))
   r(x-k,y+i,2*k+1,1,color)
  }
 }
 function line(x,y,u,v,size,color){
  const n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,size,size,color)
 }
 function glow(x,y,a,color){
  pixelLight(c,x,y,a,color)
 }
 function bolts(x,y,n,step,color){
  for(let i=0;i<n;i++){
   r(x+i*step,y+1,2,2,ink)
   r(x+i*step,y,2,1,color)
  }
 }
 return {r,oval,line,glow,bolts}
}

// Matching enamel nameboards on the platform rail and the shed wall.
export function stationBoard(c,x,y,stacked=false){
 const {r}=tools(c)
 const lines=stacked?['SILVER','JUNCTION']:['SILVER JUNCTION']
 const width=stacked?94:164,h=stacked?33:21
 const left=x-width/2
 r(left,y+2,width,h,ink)
 r(left+1,y,width-2,h,ink)
 r(left+2,y+1,width-4,h-2,shine)
 r(left+3,y+2,width-6,h-4,ink)
 for(const edge of [left+5,left+width-7])r(edge,y+(h>>1),2,2,shine)
 for(const [row,line] of lines.entries()){
  const letters=[...line].map(ch=>ch===' '?['....']:type[ch])
  let pen=x-Math.floor(letters.reduce((w,g)=>w+g[0].length+2,-2)/2)
  for(const glyph of letters){
   glyph.forEach((bits,j)=>[...bits].forEach((bit,i)=>{
    if(bit==='#')r(pen+i,y+6+row*12+j,1,1,'#fff9e8')
   }))
   pen+=glyph[0].length+2
  }
 }
}

function signal(c,{r,oval,line},running,platform){
 // The platform has a direct linkage. In the works the rod runs down to the track.
 r(439,18,9,111,ink)
 r(441,20,5,106,shine)
 for(let y=34;y<123;y+=20)r(441,y,5,10,red)
 r(433,120,21,10,ink)
 r(435,121,16,3,slate)
 const pin=running?57:28
 for(const [w,color] of [[6,ink],[3,steel],[1,shine]]){
  if(platform)line(390,85,417,85,w,color)
  else line(417,85,417,128,w,color)
  line(417,85,417,pin,w,color)
 }
 for(const y of [pin,85]){
  oval(419,y+2,6,6,ink)
  oval(419,y+2,4,4,copper)
  oval(419,y+2,2,2,iron)
 }
 for(let i=0;i<34;i++){
  const y=22+(running?i:0)
  r(444-i,y,1,13,ink)
  if(i<32)r(444-i,y+2,1,9,i>22&&i<28?shine:red)
 }
 signalLamp(c,444,28,running)

}

export function platformClock(c,t,state,clear,elapsed=Infinity){
 const running=state==='running'
 // Load the coil slowly, then let the escapement spring back and settle.
 const u=Math.max(0,elapsed-.27)
 const kick=state!=='stalled'||elapsed>1.1?0:
  elapsed<.27?Math.sin(elapsed/.27*Math.PI/2):Math.cos(u*26)*Math.exp(-u*5.5)
 const brush=tools(c)
 signal(c,brush,clear,true)
 const {r,oval,line,bolts}=brush
 // Fluted post and open movement.
 r(340,48,57,88,ink)
 r(342,50,53,82,pine)
 r(344,54,49,74,ink)
 for(const x of [337,392]){
  r(x,46,8,86,ink)
  r(x+2,48,5,82,jade)
  r(x+2,56,1,74,mint)
  for(const y of [60,122]){
   r(x-1,y,10,7,ink)
   r(x,y+1,8,4,copper)
   r(x,y+1,8,1,gold)
  }
 }
 r(334,130,69,12,ink)
 r(336,132,65,6,pine)
 r(336,132,65,2,jade)
 bolts(340,135,5,14,copper)
 function gear(x,y,a,n,angle){
  oval(x,y,a-2,a-2,rust)
  oval(x,y-1,a-3,a-3,copper)
  for(let i=0;i<n;i++){
   const b=angle+i*2*Math.PI/n
   r(x-1+(a-2)*Math.cos(b),y-1+(a-2)*Math.sin(b),3,3,copper)
  }
  oval(x,y,a-5,a-5,ink)
  for(let i=0;i<4;i++){
   const b=angle+i*Math.PI/2
   line(x-1,y-1,x-1+(a-4)*Math.cos(b),y-1+(a-4)*Math.sin(b),2,gold)
  }
  oval(x,y,3,3,rust)
  oval(x,y,1,1,light)
 }
 const turn=running?t:kick*.64
 gear(354,80,11,12,turn)
 gear(374,79,11,12,-turn+.26)
 gear(386,90,7,8,turn*1.5)
 gear(383,117,10,12,turn)
 gear(366,122,9,10,-turn*1.2)
 gear(352,113,10,12,turn)
 // Recessed mainspring barrel with a square arbor and outer catch.
 oval(368,99,16,16,ink)
 oval(368,99,15,15,copper)
 oval(368,98,14,14,gold)
 oval(368,99,13,13,rust)
 oval(368,100,12,12,ink)
 r(366,97,5,5,steel)
 r(366,97,5,1,shine)
 r(379,97,4,5,copper)
 if(running){
  for(let i=0;i<=160;i++){
   const a=i*Math.PI/40,d=2+i/16
   r(367+d*Math.cos(a),98+d*Math.sin(a),2,2,Math.sin(a)<0?light:gold)
  }
 }
 if(state==='stalled'){
  const pitch=5-2.7*kick
  for(let i=0;i<5;i++){
   const y=108-Math.round(i*pitch)
   oval(368,y,9,3,ink)
   oval(368,y,8,2,steel)
   oval(368,y,6,1,ink)
   r(362,y+1,12,1,shine)
   if(i<4)line(375,y,361,y-pitch,2,steel)
  }
 }
 // Railway dial. The broad hour hand sits just short of twelve.
 oval(368,40,34,34,ink)
 oval(368,40,32,32,pine)
 oval(368,39,31,31,jade)
 oval(368,40,29,29,ink)
 oval(368,40,27,27,copper)
 oval(368,39,26,26,gold)
 oval(368,40,25,25,oak)
 oval(368,41,24,24,'#fff0c1')
 for(let i=0;i<60;i++){
  const a=i*Math.PI/30,d=i%5?22:i%15?19:17,w=i%5?1:2
  line(367+22*Math.sin(a),39-22*Math.cos(a),367+d*Math.sin(a),39-d*Math.cos(a),w,i%5?rust:ink)
 }
 line(366,38,running?366:365,27,4,ink)
 const angle=running?0:-Math.PI/6+kick*.39
 line(367,39,367+Math.round(20*Math.sin(angle)),39-Math.round(20*Math.cos(angle)),2,claret)
 oval(368,40,3,3,ink)
 oval(368,40,1,1,gold)
}

// The locomotive stays on the rails. Only the departure moves it.
export function works(c,t=0,offset=0,running=false,boarding=false){
 const brush=tools(c)
 const {r,oval,line,glow,bolts}=brush
 c.save()
 // Soot-stained brick, high windows and riveted roof trusses.
 r(0,0,480,132,'#392637')
 for(let j=0;j<16;j++)for(let i=0;i<=24;i++)
  r(i*20-j%2*10,j*8,19,7,['#58303a','#5e333b','#67373b','#50303c'][(i*3+j*j+i*j)%4])
 for(let x=0;x<480;x+=80){
  r(x+6,0,69,55,ink)
  for(let i=0;i<5;i++){
   const u=x+9+i*13
   r(u,0,11,52,'#d67549')
   r(u,7,11,34,'#ffa961')
   r(u,18,11,11,'#ffdb84')
   r(u,36+i*3%7,11,12,'#ba5e42')
  }
  for(const y of [14,32,49])r(x+6,y,69,3,iron)
  r(x-5,0,11,128,ink)
  r(x-2,0,5,128,iron)
  r(x-4,0,1,128,rust)
  for(const d of [-1,1]){
   line(x,43,x+36*d,0,5,ink)
   line(x,41,x+34*d,0,1,slate)
  }
  r(x-5,40,11,12,iron)
  bolts(x-3,42,2,5,steel)
  bolts(x-3,48,2,5,steel)
 }
 r(0,54,480,6,ink)
 r(0,54,480,1,copper)
 r(0,114,480,15,iron)
 r(0,115,480,2,ink)
 // Pendant lamp above the fitting bay.
 {
  const x=167
  r(x-1,0,3,34,ink)
  r(x-4,28,9,7,iron)
  for(let i=0;i<6;i++)r(x-5-i,34+i,11+i*2,1,pine)
  r(x-12,40,25,2,ink)
  oval(x,43,5,3,light)
  glow(x,52,55,'#ffb74b88')
 }
 // Flagstones. Keep the seams at cell boundaries all the way to the exits.
 r(0,128,480,192,'#4e3940')
 for(let j=4;j<=9;j++)for(let i=0;i<15;i++){
  const x=i*32,y=j*32,k=(17*i+31*j+i*j*5)%13
  r(x+1,y+1,31,31,'#695057')
  r(x+1,y+1,31,29,['#89655b','#926c5c','#8c695e','#966f5d'][k%4])
  r(x+2,y+1,29,1,'#b0876d')
  r(x+1,y+2,1,27,'#a67e69')
  r(x+4+k,y+3+k*7%23,3+k%6,1,'#69424766')
  r(x+17+k,y+4+k,2,1,'#f3c38555')
 }
 for(let y=160;y<288;y++){
  for(const x of [30,110,190,270,350])r(x-(y-160)*.6,y,47,1,'#ffbf5612')
 }
 for(let i=0;i<52;i++){
  const x=i*157%480,y=161+i*37%124
  r(x,y,2+i%4,2,'#48333b50')
  r(x,y,2,1,'#ffdd9e55')
 }
 // Sleepers and rails.
 r(0,128,480,32,'#46303a')
 for(let x=0;x<480;x+=16){
  r(x+2,129,10,31,ink)
  r(x+3,129,8,28,oak)
  r(x+3,129,2,28,rust)
 }
 function rails(x,w){
  for(const y of [131,150]){
   r(x,y,w,7,ink)
   r(x,y,w,4,slate)
   r(x,y,w,2,steel)
   r(x,y,w,1,shine)
   bolts(x+5,y+4,w/16,16,steel)
  }
 }
 rails(0,480)
 stationBoard(c,363,69,true)
 signal(c,brush,running,false)
 locomotive(c,t,offset)
 if(boarding){
  // Enamel dining car sign, mounted inside the same door hit area.
  r(65,35,25,30,ink)
  r(66,36,23,27,gold)
  r(67,37,21,25,claret)
  for(const x of [70,73,76])r(x,40,2,7,light)
  r(70,47,8,2,light)
  r(71,49,6,1,light)
  r(73,50,2,9,light)
  r(84,40,2,19,light)
  r(82,42,2,10,light)
  r(81,46,1,6,light)
  // The boarding stair bridges the track only when the train is at rest.
  r(33,88,30,72,ink)
  for(let y=89;y<160;y+=8){
   r(36,y,24,6,iron)
   r(36,y,24,3,steel)
   r(36,y,24,1,shine)
  }
  for(const x of [32,59]){
   r(x,86,6,74,ink)
   r(x+1,87,4,71,rust)
   r(x+2,87,2,70,gold)
   for(const y of [86,119,154]){
    r(x-1,y,8,6,ink)
    r(x,y,6,4,copper)
    r(x+1,y,4,2,light)
   }
  }
 }
 // Cast iron side walls and thresholds open onto the platform and cinema.
 for(const side of [0,1]){
  c.save()
  if(side){c.translate(480,0);c.scale(-1,1)}
  const base=side?'#562034':'#375171',edge=side?'#b44b40':'#7ba4bc'
  r(0,160,32,32,base)
  for(const y of [162,188])r(0,y,32,2,side?gold:shine)
  for(let i=0;i<32;i+=8)r(i,165,3,23,edge)
  for(let y=192;y<288;y+=32){
   r(0,y,32,32,ink);r(0,y+1,30,30,iron);r(1,y+2,26,27,slate)
   r(3,y+4,22,23,iron);r(4,y+5,20,20,base)
   r(0,y,31,2,steel)
  }
  glow(0,174,48,side?'#ff8b525c':'#82cfff73')
  c.restore()
 }
 // Foreground ironwork.
 r(0,288,480,32,ink)
 r(0,290,480,30,'#392838')
 for(let x=0;x<480;x+=16){
  r(x+5,288,6,32,ink)
  r(x+6,290,2,28,slate)
  oval(x+8,291,4,3,iron)
  r(x+6,289,3,1,copper)
 }
 for(const y of [296,312]){
  r(0,y,480,7,ink)
  r(0,y,480,2,slate)
  r(0,y,480,1,steel)
  bolts(7,y+2,30,16,rust)
 }
 // The iron railing breaks for the steps down to the freight yard.
 r(224,288,32,32,ink)
 for(let y=288;y<320;y+=8){
  r(225,y,30,6,oak)
  r(225,y,30,4,rust)
  r(225,y,30,1,gold)
 }
 for(const x of [218,256]){
  r(x,285,6,35,ink)
  r(x+1,286,3,33,slate)
  oval(x+2,286,4,4,ink)
  oval(x+2,285,3,3,copper)
  r(x+1,283,3,2,light)
 }
 glow(240,320,36,'#ffb74b55')
 c.restore()
}

export function locomotive(c,t,offset){
 const {r,oval,line,glow,bolts}=tools(c)
 c.save()
 c.translate(Math.round(offset),0)
 const phase=offset/21
 // Running gear, with a common crank phase for the three driving wheels.
 oval(158,135,167,8,'#110e2199')
 r(0,87,302,24,ink)
 r(0,94,308,9,claret)
 r(0,95,308,2,scarlet)
 bolts(3,99,30,10,copper)
 function wheel(x,y,a){
  oval(x,y,a,a,ink)
  oval(x,y,a-2,a-2,steel)
  oval(x,y,a-3,a-3,red)
  oval(x,y,a-6,a-6,ink)
  for(let i=0;i<10;i++){
   const angle=i*Math.PI/5+offset/a
   line(x-1,y-1,x-1+Math.cos(angle)*(a-5),y-1+Math.sin(angle)*(a-5),2,red)
  }
  oval(x,y,6,6,claret)
  oval(x,y,4,4,copper)
  oval(x,y,2,2,iron)
 }
 for(const x of [15,267,300])wheel(x,119,12)
 for(const x of [70,138,206])wheel(x,110,21)
 const dx=-Math.round(7*Math.sin(phase))
 const dy=Math.round(7*Math.cos(phase))-5
 r(68+dx,112+dy,142,7,ink)
 r(68+dx,113+dy,142,4,steel)
 r(68+dx,113+dy,142,1,shine)
 for(const x of [70,138,206]){
  oval(x+dx,115+dy,4,4,iron)
  oval(x+dx,115+dy,2,2,shine)
 }
 line(207+dx,114+dy,261,105,4,slate)
 line(207+dx,114+dy,261,105,1,shine)
 r(249,97,32,15,ink)
 r(251,99,28,8,iron)
 r(251,100,28,2,steel)
 for(let i=0;i<21;i++)r(306+i*.65,106+i,6+Math.round(i*.6),1,i%5?claret:scarlet)
 // Coal bunker and cab.
 r(0,47,38,43,ink)
 for(let i=0;i<17;i++)oval(i*11%34,41+i*7%12,5,4,i%3?iron:slate)
 r(0,51,36,32,pine)
 r(0,53,35,3,jade)
 bolts(2,79,5,7,mint)
 r(34,22,74,68,ink)
 r(37,25,68,59,pine)
 r(38,28,66,50,jade)
 {
  const x=73
  r(x,31,26,30,copper)
  r(x+1,32,24,28,ink)
  r(x+3,34,20,23,'#f68a39')
  r(x+3,39,20,18,'#ffcd61')
  r(x+12,32,2,27,pine)
  r(x+1,40,24,2,pine)
  r(x-1,60,28,2,gold)
 }
 r(38,65,66,1,mint)
 oval(85,74,13,7,ink)
 oval(85,73,12,6,copper)
 oval(85,73,10,4,claret)
 for(let i=0;i<4;i++)r(82+i,70+i,7-2*i,7-2*i,i%2?gold:copper)
 r(28,18,86,8,ink)
 r(31,16,80,5,iron)
 r(36,15,70,2,slate)
 r(29,23,84,1,copper)
 // The empty cylindrical saddle sits between two opposed flanges.
 function flange(x){
  oval(x,67,11,27,ink)
  oval(x,67,9,25,copper)
  oval(x,67,7,22,iron)
  oval(x,67,6,19,ink)
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   r(x-1+Math.cos(a)*8,66+Math.sin(a)*23,2,2,gold)
  }
 }
 flange(111)
 flange(243)
 r(117,86,124,7,ink)
 r(117,87,124,2,steel)
 for(const x of [125,213]){
  for(let i=0;i<13;i++)r(x+i,75+i,17-i,1,iron)
  line(x,75,x+12,87,2,rust)
 }
 // Boiler.
  for(const x of [147,202]){
   oval(x,39,12,12,ink)
   oval(x,39,10,10,copper)
   r(x-10,38,21,8,rust)
   r(x-7,33,5,3,gold)
   r(x-14,41,29,4,ink)
  }
  r(110,40,136,54,ink)
  r(111,42,134,48,pine)
  r(111,45,134,29,jade)
  r(111,49,134,7,mint)
  r(111,51,134,2,'#a1cf9d')
  r(111,77,134,3,iron)
  for(const x of [112,135,170,213,238]){
   r(x,41,7,50,ink)
   r(x+1,42,5,47,rust)
   r(x+1,45,5,28,copper)
   r(x+1,49,5,8,gold)
   r(x+1,51,5,2,light)
  }
  r(107,63,143,4,ink)
  r(107,63,143,2,copper)
  bolts(115,63,6,24,gold)
  r(107,85,138,2,copper)
  glow(85,55,36,'#ff8b4355')
 // Smokebox, headlamp, chimney.
 r(248,40,44,55,ink)
 r(250,44,39,40,iron)
 r(250,49,39,10,slate)
 r(250,51,39,2,steel)
 oval(291,67,10,27,ink)
 oval(291,67,8,24,slate)
 oval(291,67,6,22,iron)
 r(289,47,2,40,ink)
 r(286,62,12,4,steel)
 bolts(251,80,5,8,steel)
 r(256,19,22,23,ink)
 r(259,22,16,17,iron)
 r(262,22,4,17,slate)
 for(let i=0;i<10;i++)r(249+i,12+i,36-2*i,1,i<3?copper:ink)
 r(248,10,38,3,ink)
 r(253,37,28,5,ink)
 r(253,38,28,2,rust)
 r(297,53,14,20,ink)
 r(300,55,9,15,copper)
 r(306,56,5,13,light)
 glow(310,62,32,'#ffe97699')
 r(0,90,316,5,ink)
 r(0,90,316,2,copper)
 r(302,94,17,10,red)
 r(316,91,5,14,ink)
 // Open cab door, handrails and boarding steps.
 r(40,34,27,57,copper)
 r(43,31,21,3,copper)
 r(42,36,23,53,ink)
 r(45,33,17,4,ink)
 r(45,36,17,46,'#532835')
 r(45,36,17,18,iron)
 r(45,36,17,1,slate)
 r(57,61,5,21,ink)
 r(56,60,6,3,rust)
 r(43,82,21,4,oak)
 r(42,86,23,2,gold)
 for(const x of [39,66]){
  r(x-1,58,4,28,ink)
  r(x,59,2,25,gold)
  r(x,62,1,13,light)
 }
 for(let i=0;i<3;i++){
  const y=92+i*9
  r(40-i,y,24,7,ink)
  r(41-i,y,22,4,slate)
  r(41-i,y,22,1,shine)
 }
  for(let i=0;i<17;i++){
   const u=(i+t*6)%17
   oval(267-6*u,8-u*.8+Math.sin(u*1.3)*2,6+Math.floor(u*.7),4+Math.floor(u*.6),'#f4e3c587')
  }
  for(let i=0;i<9;i++){
   const u=(i+t*5)%9
   oval(278+u*3,107-u*u*.33,3+Math.floor(u),2+Math.floor(u*.7),'#fff3d950')
  }
 c.restore()
}
