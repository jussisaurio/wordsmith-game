import {pixelGrid} from './pixel-grid.js'
import {tools} from './works-art.js'
import {furniture} from './venice-furniture.js'
import {liner} from './venice-props.js'

const ink='#201a32',slate='#343252',plum='#693952',wine='#832d40',red='#bf4340',tile='#ed6944',
 oak='#834239',wood='#ae6040',copper='#d48245',gold='#ffcc70',cream='#fff0ba',
 jade='#216477',sea='#46bcc0',foam='#a6f1d9',shade='#2a15395c'
let island

function outerLight(c){
 const {r,line,oval,glow}=tools(c)
 let seed=327
 const roll=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
 function band(x,y,w,...colors){
  colors.forEach((color,i)=>r(x,y+i,w,1,color))
 }
 // The last daylight from the crossing.
 for(const [y,color] of [[0,'#444474'],[14,'#635488'],[31,'#af6783'],[49,'#eb8675'],[69,'#ffb96b'],[84,gold],[91,'#467589'],[108,'#305b7d'],[156,'#234666'],[244,'#183756']])r(0,y,480,320-y,color)
 for(let i=0;i<42;i++){
  const x=roll(480),y=8+roll(70)
  for(let j=0;j<5;j++)oval(x+roll(42),y-j,roll(26),roll(4),j?'#ffd39124':'#ffce9088')
 }
 oval(414,66,21,21,cream)
 glow(414,66,92,'#ffb654bd')
 for(let i=0;i<950;i++){
  const x=roll(480),y=91+roll(229)
  r(x,y,3+roll(16),1+roll(2),['#0b244844','#3ca1b344','#84d3cc4a'][roll(3)])
  if(i<110)r(388+roll(48),91+roll(68),roll(18),1,i%4?'#ffaf7088':cream)
 }
 for(const [x,y,a] of [[308,29,6],[330,21,5],[347,36,7],[466,52,4]]){
  for(const d of [-1,1]){
   line(x,y,x+d*a,y-4,2,slate);line(x+d*a,y-4,x+d*(a+3),y-3,1,slate)
  }
 }
 function rock(x,y,w,h){
  // Broken basalt columns, rim-lit at the waterline.
  oval(x,y+3,w+9,6,jade);oval(x,y+2,w+5,4,sea);oval(x,y+1,w+3,3,foam)
  const lean=roll(16)-8,split=roll(9)-5
  for(let i=0;i<h;i++){
   const k=Math.round((h-i)*lean/h),a=w-Math.max(0,8-i)-Math.max(0,6-h+i)
   r(x+k-a,y-h+i,a*2,1,ink)
   const d=split+Math.round(i/5)
   r(x+k-a+1,y-h+i,a*2-2,1,slate)
   r(x+k+Math.min(d,a-2),y-h+i,Math.max(0,a-d-2),1,'#655067')
   if(i<11||i%19<7)r(x+k+a-3,y-h+i,2,1,'#ac6b65')
   if(i>10&&i<32)r(x+k-a+Math.floor(i/4),y-h+i,2,1,ink)
   if(i<6)r(x+k-a+1,y-h+i,a*2-2,1,i<3?'#d88b69':'#926272')
  }
  for(let i=0;i<14;i++){
   const u=x-w-6+roll(2*w+8)
   oval(u,y+roll(5)-3,2+roll(6),roll(3),i%2?foam:sea)
   r(u,y+roll(10),2+roll(6),1,i%2?foam:sea)
  }
  if(h>30)for(let i=0;i<13;i++){
   const u=x+roll(w*2)-w,v=y-h+roll(6)
   line(u,v,u+roll(7)-3,v-roll(10),2,i%3?'#316265':'#91ad68')
   if(!roll(4))r(u,v-8,3,2,gold)
  }
 }
 // Leave the eastern berth deep enough to come alongside.
 c.save()
 c.beginPath();c.rect(0,0,365,320);c.rect(365,218,115,102);c.clip()
 for(const [x,y,w,h] of [[28,140,12,17],[34,284,14,13],[430,295,18,24],[453,300,9,8]])rock(x,y,w,h)
 for(let j=0;j<6;j++){
  const width=[178,194,163,148,106,58][j]
  for(let x=240-width;x<=240+width;x+=16+roll(10))
   rock(x,163+j*27+roll(19),16+roll(10),30+roll(20))
 }
 c.restore()
 r(93,92,42,61,oak)
 for(let y=93;y<153;y+=7)for(let x=93;x<127;x+=11)r(x,y,10,6,'#dd9b62')
 band(93,90,36,ink,tile,wine,ink)
 // The lamp gallery, tapered masonry and matching pair of windows.
 for(let i=0;i<112;i++){
  const w=20+Math.floor(i/8),y=49+i
  r(81-w,y,2*w+1,1,ink)
  r(83-w,y,2*w-3,1,i%46<23?cream:red)
  r(83-w,y,14,1,shade);r(83-w,y,6,1,shade)
  r(73+w,y,5,1,'#fff6b576')
 }
 for(const y of [65,111]){
  oval(82,y,7,7,ink);r(75,y,15,14,ink)
  oval(82,y,5,5,copper);r(77,y,11,12,copper);r(78,y-2,8,13,gold)
  r(81,y-4,2,16,oak);r(77,y+3,10,2,oak)
  band(73,y+13,19,ink,cream,wood,ink)
  glow(82,y,24,'#ffac4477')
 }
 band(45,156,73,ink,cream,copper,plum,ink)
 r(80,2,3,13,ink);oval(81,4,2,2,gold)
 for(let j=0;j<15;j++){
  r(79-j*2,9+j,5+j*4,1,ink)
  r(81-j,10+j,3+j*2,1,jade);r(82+j,10+j,3,1,sea)
 }
 r(58,23,47,24,ink);r(61,25,41,20,gold)
 for(let i=0;i<6;i++)r(64,27+i*3,35,2,cream)
 for(const x of [68,93])r(x,24,2,22,slate)
 for(let x=51;x<114;x+=6)r(x,38,2,11,ink)
 for(const y of [22,38,47])band(48,y,67,copper,ink,ink)
 band(52,50,59,jade,slate,ink)
 glow(81,34,41,'#ffe97ab5')

 // Tiled cutaway. The central steps extend to the south landing.
 r(115,64,249,163,ink)
 r(119,68,241,61,'#bf7049')
 for(let y=72;y<124;y+=7)for(let x=120+(y%2)*8;x<347;x+=17)r(x,y,16,6,['#db8853','#cb7a4e','#e2985c'][roll(3)])
 for(const x of [118,158,209,269,313,354]){
  r(x,66,8,64,oak);r(x+1,70,2,58,copper);r(x+6,70,2,58,plum)
 }
 // Terracotta pantiles and chimney.
 r(178,27,19,34,ink);r(180,29,15,28,wood)
 for(let y=31;y<56;y+=5)band(180,y,15,copper,oak)
 band(175,24,25,ink,cream,tile,oak,ink)
 for(let j=0;j<4;j++)for(let i=0;i<27+j;i++){
  const x=119+i*9-j*4,y=43+j*6
  r(x,y,9,9,wine);oval(x+4,y+6,4,3,ink)
  oval(x+4,y+5,4,3,red);r(x+1,y,6,6,roll(3)?red:'#ad363c');r(x+5,y,2,6,tile);r(x+5,y+5,2,1,gold)
 }
 band(108,42,263,ink,gold,tile,wine)
 band(110,69,260,ink,copper,oak,ink)
 for(let y=128;y<224;y+=8)for(let x=128;x<(y>=192?320:352);x+=32){
  r(x,y,32,8,oak);r(x,y,31,7,['#b86c45','#bc7149','#c87c4b'][roll(3)])
  r(x+1,y,30,1,'#ffce8155');r(x+roll(17),y+3,11,1,'#73374744')
 }
 for(const x of [116,352]){
  r(x,128,12,97,ink);r(x+2,128,8,95,oak);r(x+3,128,5,95,copper)
  for(let y=129;y<224;y+=12)band(x+2,y,8,gold,wood)
 }
 // The firewood fills the short corner beside the berths.
 r(320,192,32,31,oak)
 for(let y=197;y<224;y+=9)for(let x=325;x<351;x+=10){
  oval(x,y,5,5,ink);oval(x,y,4,4,copper);oval(x,y,3,3,wood);oval(x,y,2,2,gold);r(x,y,1,1,oak)
 }
 band(319,191,34,ink,cream,wood,oak)
 // A little framed sailboat above the wainscot.
 for(const [i,col] of [[0,oak],[1,gold],[2,wood],[3,sea]])r(128+i,84+i,29-i*2,23-i*2,col)
 r(131,99,23,5,jade);r(142,88,1,13,oak)
 for(let i=0;i<9;i++){
  r(141-i,90+i,i+1,1,cream)
  r(144,90+i,1+Math.floor(i*.75),1,red)
 }
 band(134,100,17,ink,oak);r(138,102,9,1,foam)
 band(126,124,32,copper,oak,wood,oak)
 // Stove, firebox, hob and kettle.
 r(183,72,9,35,slate);r(184,73,2,32,ink);r(189,73,2,30,wood)
 r(167,104,39,24,ink);r(169,107,35,18,slate)
 band(165,103,43,ink,gold,oak,ink)
 r(173,109,21,14,ink);r(175,111,17,10,red)
 for(let i=0;i<16;i++)r(175+i,120,1,-1-roll(8),i%3?tile:gold)
 for(const x of [179,183,187])r(x,110,1,12,ink)
 oval(194,95,6,6,ink);oval(194,95,4,4,copper)
 line(188,100,182,94,3,ink);oval(194,99,8,5,ink);oval(194,99,6,3,jade);r(196,97,2,3,sea)
 glow(183,117,43,'#ff8923af')
 // A brass porthole above the sink.
 for(const [a,col] of [[19,oak],[17,gold],[15,ink],[13,'#fe9266']])oval(241,93,a,a,col)
 for(let i=-12;i<=12;i++)r(241+i,95,1,Math.floor(Math.sqrt(169-i*i))-1,jade)
 r(239,80,3,27,oak);r(228,92,27,2,oak)
 r(213,110,54,18,oak)
 for(const x of [215,241]){
  r(x,113,24,13,wood);r(x+1,114,22,11,copper);r(x+10,115,4,2,oak)
 }
 band(211,108,58,ink,cream,gold,oak)
 band(228,108,26,jade,sea,cream,cream)
 line(225,109,225,101,2,ink);line(225,101,231,101,2,ink);r(231,102,2,3,ink)
 // Twin berths, turned posts, patchwork quilts.
 for(const y of [81,105]){
  r(284,y,65,21,ink);r(285,y+1,63,18,plum)
  r(286,y+10,61,8,cream);oval(295,y+8,8,4,cream)
  for(let j=0;j<3;j++)for(let i=0;i<8;i++)r(304+i*5,y+6+j*4,5,4,(i+j)%2?(y===81?jade:red):(y===81?sea:tile))
  r(303,y+6,4,12,gold);band(282,y+18,69,ink,gold,wood,oak,ink)
 }
 for(const x of [282,346]){
  r(x,79,6,49,ink);r(x+1,80,3,47,wood);oval(x+2,79,3,3,gold)
 }
 for(const x of [327,338])r(x,96,3,32,oak)
 for(let y=99;y<128;y+=6)band(327,y,14,copper,oak)
 r(275,73,2,18,ink);r(270,87,12,16,ink);r(272,89,8,12,gold);r(274,91,4,8,cream)
 glow(276,95,43,'#ffae42c4')
 // Braided rug and the twins' game.
 for(let x=174;x<305;x+=4)r(x,140,2,77,'#ffc079')
 for(const [i,col] of [[0,plum],[2,wine],[4,copper],[6,wine],[10,'#9b3b40']])r(172+i,144+i,136-2*i,69-2*i,col)
 for(let x=180;x<306;x+=8)for(const y of [151,205])oval(x,y,2,1,gold)
 for(const x of [180,299])for(let y=159;y<204;y+=8)oval(x,y,1,2,gold)
 glow(240,166,100,'#ffb44535')
 // Project the hotplate forward from the stove into the room.
 r(160,124,32,36,ink);r(162,126,28,30,slate)
 oval(176,144,16,13,ink);oval(176,144,15,12,copper);oval(176,144,13,11,slate)
 band(160,156,32,ink,gold,wood,ink)
 // A copper frying pan with a long handle and a tin lip.
 r(142,141,24,7,ink);r(143,142,21,4,copper);r(145,142,15,1,gold)
 oval(176,149,20,12,ink);oval(176,147,19,12,copper);oval(176,145,19,11,cream)
 oval(176,145,17,9,slate)
 for(let i=0;i<5;i++){
  const x=159+i*7
  r(x,158,4,4,wine);r(x+1,158,2,3,gold)
 }
 // Small bench lathe, with a toothed chuck facing the tailstock.
 r(288,146,32,13,ink);r(290,149,28,8,jade)
 band(288,145,32,ink,foam,sea,ink)
 r(289,125,11,20,ink);r(291,127,7,17,jade);r(291,128,2,14,sea)
 r(295,129,7,12,ink);r(297,130,4,10,slate)
 for(const y of [129,134,139])band(299,y,5,ink,foam,slate)
 r(311,129,7,16,ink);r(313,131,3,13,sea)
 band(306,133,14,ink,cream,copper,ink)
 for(const [a,col] of [[5,ink],[4,gold],[3,slate],[1,cream]])oval(312,152,a,a,col)
 r(293,151,7,3,ink);r(294,151,2,2,tile)
 furniture(c,'dominoes',224,160,32,32)
 for(const [x,y,w] of [[115,224,77],[320,224,44],[192,288,32],[256,288,32],[288,256,32]]){
  r(x,y,w,12,ink);r(x+1,y+1,w-2,8,plum)
  band(x,y,w,cream,copper,oak,ink)
 }
 for(const [x,y,n] of [[192,224,4],[192,256,3],[224,288,1]]){
  for(let i=0;i<n;i++)for(let j=0;j<32;j+=8){
   const u=x+i*32
   r(u,y+j,32,8,slate);r(u,y+j,31,6,'#987271')
   band(u,y+j,31,'#efb479','#cb926e')
   r(u+roll(22),y+j+3,8,1,'#b98a73')
  }
 }
 for(const x of [0,480])glow(x,320,125,'#1912348c')
}

function landing(c,t){
 const p=tools(c),{r,line,oval}=p
 const y=191+Math.round(Math.sin(2*t))
 for(let i=0;i<35;i++)r(368+i*29%101+Math.sin(i+t*2)*3,y+1+i*7%16,3+i%9,1,i%3?jade:gold)
 liner(p,356,y,t,'STEAMER')
 // Mooring rope and a hinged gangplank through the gate.
 for(const [d,color] of [[0,ink],[1,gold]]){
  line(358,148+d,368,161+d,3-2*d,color)
  line(368,161+d,388,y-24+d,3-2*d,color)
 }
 r(320,162,61,29,ink)
 for(let x=322;x<380;x+=6){
  r(x,165,5,23,wood);r(x,165,2,23,copper)
  for(const u of [168,184])r(x+1,u,1,1,ink)
 }
 for(const u of [162,188]){
  r(320,u,61,3,ink);r(322,u,57,1,gold)
  for(const x of [324,375]){
   r(x-2,u-7,5,9,ink);r(x-1,u-6,2,6,copper)
   oval(x,u-8,3,3,ink);oval(x,u-8,2,2,gold)
  }
 }
}

export function lightArt(c,t=0,v={}){
 if(!island){
  island=new OffscreenCanvas(480,320)
  outerLight(pixelGrid(island))
 }
 c.drawImage(island,0,0)
 const {r,glow,oval}=tools(c)
 if(v.reduced)t=0
 if(v.landed)landing(c,t)
 glow(81,34,52,'#fff69c'+Math.round(115+84*Math.sin(t*2)).toString(16))
 const reach=Math.round(200*Math.sin(t*.76))
 for(let i=0;i<Math.abs(reach);i++){
  const radius=4+Math.floor(i/17)
  r(81+Math.sign(reach)*i,34-radius,1,2*radius,'#fff6b12d')
 }
 for(let i=0;i<6;i++){
  const h=(i*8+Math.floor(t*13))%48
  oval(186+h/2+3*Math.sin(h/6),24-h,4+(h>>2),3+(h>>3),'#ffdfcb41')
 }
 for(let i=0;i<84;i++){
  const x=7+i*83%466+Math.round(Math.sin(i+t*2)*4),y=98+i*47%218
  if(x<24||x>456&&(!v.landed||y>192)||y>265&&(x<90||x>390))r(x,y,2+i%8,1,'#a2efebba')
 }
}
