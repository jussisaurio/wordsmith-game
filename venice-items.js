import {pixelGrid} from './pixel-grid.js'
import {wordActors,parse,plainAdjective,combinations} from './venice-words.js'
import {height,scale,oversized,speed} from './venice-physics.js'
import {swimmers,gilding,materials} from './venice-rules.js'
import {tools} from './works-art.js'
import {venicePerson} from './venice-people.js'

const ink='#201934',navy='#38345a',slate='#536080',steel='#779bb3',ice='#a8e3ee',
 sea='#127987',mint='#58dfc5',foam='#b9ffeb',plum='#732b47',red='#cb3738',coral='#ff7753',
 nut='#803933',oak='#bf6237',amber='#f49835',gold='#ffd05a',cream='#ffe8a6',white='#fffee6'

function brush(c){
 const {r,line,oval}=tools(c)
 function box(x,y,w,h,body,light){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,body)
  if(light)r(x+1,y+1,w-2,1,light)
 }
 function ball(x,y,a,b,body,light){
  oval(x,y,a,b,ink);oval(x,y,a-1,b-1,body)
  if(light)oval(x,y-1,a-2,b-2,light)
 }
 function rod(x,y,u,v,size,color){
  line(x-1,y-1,u-1,v-1,size+2,ink);line(x,y,u,v,size,color)
 }
 function star(x,y){
  r(x-1,y-1,3,3,gold);r(x-2,y,5,1,white);r(x,y-2,1,5,white)
 }
 return {r,line,oval,ball,box,rod,star}
}

// Face anchors in each living sprite's local grid. Swimmers share goggles.
const swimmerFace={mouth:[16,20],eyes:[11,20],y:14}
const faces=new Map([
 ['SUPERMODEL',{mouth:[17,9],eyes:[12,19],y:5}],
 ...['STARFISH','SEA STAR'].map(name=>[name,{mouth:[16,19],eyes:[13,19],y:15}]),
 ...Object.keys(swimmers).map(name=>[name,swimmerFace]),
 ['FISH',{mouth:[24,18],eyes:[22],y:13}],
 ['GOLDFISH',{mouth:[26,18],eyes:[23],y:13}],
 ['GIANT',{mouth:[17,14],eyes:[12,19],y:8}],
 ['PELICAN',{mouth:[5,16],eyes:[14],y:11}],
 ['WALRUS',{mouth:[17,16],eyes:[11,20],y:10}],
 ['BEETLE',{mouth:[17,18],eyes:[11,21],y:12}]
])
function haze(c,{mouth:[x,y],eyes,y:lid},t){
 const {r,line,oval}=brush(c)
 for(const eye of eyes){
  r(eye-3,lid-2,7,5,ink);r(eye-2,lid-1,5,3,coral)
  r(eye-2,lid+1,5,1,cream);r(eye,lid+1,2,1,ink)
 }
 const tip=Math.min(30,x+10)
 line(x,y,tip,y-3,4,ink);line(x,y,tip,y-3,2,white)
 r(tip-1,y-4,2,3,red);r(tip,y-4,1,2,Math.sin(t*12)>0?gold:coral)
 for(let j=0;j<4;j++){
  const rise=(j*4+t*9)%15
  oval(tip-1+Math.sin(rise*.6)*2,y-6-rise,1+Math.floor(rise/5),2,'#ede7ffe0')
 }
}
function paint(c,name,t,height,cast=false,cargo,talking=false){
 paintBase(c,name,t,height,cast,cargo,talking)
 if(height>0&&faces.has(name))haze(c,faces.get(name),t)
}
function paintBase(c,name,t,height,cast,cargo,talking){
 const {r,line,oval,ball,box,rod,star}=brush(c)
 const bob=Math.round(Math.sin(t*5))
 const compound=combinations.get(name==='AQUARIUM'?'FISH TANK':name)
 if(compound){
  const {host,creature}=compound
  const aquarium=host==='TANK'||host==='BOTTLE'
  if(aquarium){
   const jar=host==='BOTTLE'
   if(jar){
    box(11,1,10,9,sea,ice);box(9,1,14,4,nut,amber)
    ball(16,18,14,13,sea,mint);oval(16,18,11,10,ice)
    oval(16,21,11,7,sea);r(5,16,22,6,sea);r(5,15,22,1,white)
   }else{
    box(1,3,30,26,navy);r(3,5,26,19,ice);r(3,11,26,14,sea)
    r(3,10,26,2,foam);r(4,13,23,1,mint)
    r(24,5,4,20,'#25275760');r(23,6,1,19,white)
    for(let i=0;i<3;i++)line(6+i*2,24,5+i*3,19-i*2,1,mint)
    for(let x=4;x<28;x+=3)oval(x+1,24,1,1+x%2,x%2?amber:cream)
    box(0,2,32,4,navy,steel);box(0,26,32,4,navy,steel)
   }
   for(let j=0;j<3;j++)r(21+j%2*2,15-j*2+bob,1,1,white)
   r(6,11,2,6,white)
  }else paint(c,host,t,height,cast)
  const [x,y,size]=({TANK:[15,18,17],BOTTLE:[16,19,17],CASE:[16,15,21],
   SUIT:[16,8,21],HORN:[22,12,22],DISH:[16,15,22],HEELS:[15,10,19]})[host]
  c.save()
  const dx=aquarium?Math.round(Math.sin(t*3)*3):0
  c.translate(x+dx,y);c.scale(size/32,size/32);c.translate(-16,-16)
  paint(c,creature,t,0,cast)
  c.restore()
  return
 }
 switch(name){
 case 'BRIDGE':{
  const top=11-height*4
  for(let i=0;i<30;i++){
   const x=i+1,d=Math.abs(i-14.5),y=top+Math.floor(d*d/32)
   const end=d>10?27:y+6+Math.floor(d*d/26)
   r(x,y-4,1,2,ink);r(x,y-4,1,1,gold)
   if(i%4===2||i===0||i===29)r(x,y-3,1,3,ink)
   r(x,y,1,end-y,ink);if(i===0||i===29)continue
   r(x,y+1,1,end-y-2,nut)
   r(x,y+1,1,2,cream);if(i%4)r(x,y+3,1,end-y-5,oak)
  }
  for(const x of [1,26])box(x,24,5,4,oak,cream)
  break
 }
 case 'DECKHOUSE':{
  const top=10-height*5
  box(6,top,20,27-top,oak,cream);r(7,top+1,17,25-top,gold)
  for(const x of [8,14,20]){
   box(x,top+3,5,6,navy,sea);r(x+1,top+4,2,2,ice)
  }
  box(3,top-2,26,4,red,coral);box(2,25,28,4,nut,cream)
  if(height>=0)r(7,top+10,17,1,amber)
  break
 }
 case 'MERCURY THERMOMETER':case 'THERMOMETER':
  box(11,1,10,26,steel,ice);r(14,3,4,22,white)
  for(let i=4;i<22;i+=3)r(18,i,i%2?5:3,1,navy)
  ball(16,25,6,6,steel,white)
  if(name!=='THERMOMETER'){
   r(15,8,2,17,slate);oval(16,25,4,4,slate);star(15,24)
  }
  break
 case 'SKULL':case 'CRANIUM':
  box(9,16,14,12,'#978693',cream)
  ball(16,13,12,11,'#978693',cream)
  for(const x of [11,21])oval(x,14,3,4,ink)
  r(15,18,3,3,nut)
  for(const x of [12,16,20])r(x,24,1,3,nut)
  break
 case 'CUP':
  box(18,9,12,12,steel,cream);r(20,12,7,6,ink)
  box(3,7,20,19,steel,white);r(5,8,16,3,nut);r(5,17,16,3,red)
  box(1,25,28,4,steel,white)
  break
 case 'CUPBOARD':
  box(3,3,26,26,nut,oak);box(1,1,30,5,nut,amber)
  for(const x of [5,17]){
   box(x,7,10,14,oak,amber);r(x+1,9,8,7,nut);r(x+2,12,5,3,cream)
   r(x+6,12,2,2,white);r(x+4,18,2,2,gold);r(x,29,4,2,ink)
  }
  box(5,22,22,5,nut,amber);r(14,23,4,2,ink)
  break
 case 'SPRING':
  for(let i=0;i<5;i++){
   const y=5+i*(5+bob)
   rod(7,y,23,y+4,2,slate);rod(23,y,7,y+4,2,ice)
  }
  break
 case 'STARFISH':case 'SEA STAR':case 'STAR':{
  const animal=name!=='STAR'
  for(let j=0;j<5;j++){
   const a=j*1.257,x=16+Math.sin(a)*13,y=16-Math.cos(a)*12
   rod(16,16,x,y,4,animal?coral:gold)
   r(x,y,2,2,animal?amber:white)
  }
  ball(16,16,7,6,animal?red:amber,animal?coral:gold)
  if(animal){
   for(const x of [12,17]){r(x,13,4,5,white);r(x+1,14+bob,2,3,ink)}
   r(15,19,3,1,ink)
  }else star(14,14)
  break
 }
 case 'SEA':
  for(let j=0;j<3;j++)for(let i=1;i<30;i++){
   const y=9+j*6+Math.round(3*Math.sin(i*.4+t*2+j))
   r(i,y,1,7,navy);r(i,y,1,4,sea);r(i,y,1,2,foam)
  }
  break
 case 'TRAVELLING':
  for(const x of [9,20]){
   box(x,4,6,20,red,coral);box(x-1,20,10,7,cream,white)
   ball(x+3,27,3,3,slate,ice)
  }
  break
 case 'BAG':
  box(9,3,14,12,oak,cream);r(12,6,8,8,ink)
  box(4,11,24,18,nut,amber);r(7,14,18,6,oak);box(13,17,5,6,nut,gold)
  break
 case 'MODEL':case 'SUPERMODEL':{
  const diva=name==='SUPERMODEL'
  for(const x of [12,18]){
   rod(x,18,x+(diva?bob*3:0),28,2,amber);r(x-1,27,5,3,ink)
   rod(x,11,x+(x<16?-6:6),17,2,cream)
  }
  box(11,10,10,11,oak,diva?red:cream)
  if(diva){
   for(let j=0;j<6;j++)r(12-j,15+j,8+j*2,1,j===5?plum:coral)
   ball(16,7,9,7,oak,gold);star(4,5+bob);star(28,15-bob)
  }
  ball(16,6,5,5,amber,cream)
  if(diva){r(10,4,12,3,ink);r(15,8,3,1,red)}
  else box(6,28,20,4,oak,amber)
  break
 }
 case 'STONED':
  ball(15,17,12,10,slate,steel);r(10,13,9,2,ice);r(7,17,6,3,slate)
  haze(c,faces.get('GIANT'),t)
  break
 case 'TROPHY':{
  for(const x of [1,21]){
   box(x,5,10,10,amber,cream)
   r(x+3,8,4,4,ink)
  }
  box(13,15,6,10,amber,cream);r(14,17,2,6,gold)
  box(9,22,14,4,amber,cream);box(6,25,20,6,navy,slate)
  box(11,26,10,4,gold,cream)
  for(let i=0;i<14;i++){
   const x=6+Math.floor(i*i/27)
   r(x,5+i,32-x*2,2,ink)
   r(x+1,5+i,30-x*2,1,amber)
   r(x+2,5+i,25-x*2,1,gold)
   if(i<7)r(x+3,5+i,2,1,white)
  }
  box(5,2,22,5,gold,white)
  r(15,8,3,8,nut);r(13,9,2,2,nut);r(13,14,7,2,nut)
  star(24,3+bob)
  break
 }
 case 'PLASTIC':
  // A stack of glossy moulding sheets in the same pink as the finish.
  for(const y of [20,14,8]){
   box(3,y,26,8,'#b52571','#ff87c6')
   r(5,y+2,22,3,'#ff47a0')
   r(8,y+1,4,3,'#ffd9eb');r(13,y+1,2,3,white)
  }
  star(23,8+bob)
  break
 case 'ALBA':case 'IDA':case 'PELICAN':case 'WALRUS':case 'BEETLE':
  venicePerson(c,wordActors[name],t,talking)
  if(name==='PELICAN'&&cast){
   for(const [x,y] of [[6,3],[21,11]]){
    r(x,y,7,4,ink);r(x+1,y+1,5,2,gold)
    for(let i=0;i<3;i++)r(x+1+i*2,y-1,1,2,amber)
   }
   c.save();c.translate(14,1)
   ball(9,18,3,3,red,coral);r(8,14,3,2,ink)
   box(1,19,16,4,coral,cream);box(3,22,12,3,red);ball(9,22,2,2,white)
   r(2,24,1,2,ice);r(5,26,1,2,ice);c.restore()
  }
  break
 case 'STEAMER':case 'LIFEBOAT':{
  const ship=name==='STEAMER'
  if(ship){
   for(const x of [9,18]){
    box(x,5,5,10,red,coral);r(x,5,5,3,ink);r(x+1,8,1,5,coral)
   }
   box(5,13,22,7,cream,white)
   for(let x=7;x<26;x+=4)r(x,15,2,3,navy)
  }else{
   ball(16,16,14,5,nut,navy)
   for(const x of [8,15,22])rod(x,14,x+1,18,2,cream)
  }
  for(let y=0;y<9;y++){
   const x=1+Math.floor(y*y/12)
   r(x,18+y,32-2*x,1,ink)
   if(y>0&&y<8)r(x+1,18+y,30-2*x,1,y===1?white:ship?navy:y<5?coral:red)
  }
  if(ship){
   r(6,24,20,1,red)
   for(const x of [6,9,22,25])r(x,21,2,1,gold)
   ball(16,22,6,6,nut,red)
   for(let i=-1;i<=1;i++)line(16+i*3,19,16-i*3,25,1,gold)
   r(12,22,9,1,gold);ball(16,22,2,2,cream)
  }else{
   ball(16,21,4,4,red);r(13,20,7,2,white);r(15,18,2,7,white);oval(16,21,1,1,ink)
  }
  break
 }
 case 'DIVING BELL':
  rod(16,7,16,2,3,nut);rod(16,2,27,2,2,amber)
  ball(16,15,12,11,oak,amber);box(4,14,25,12,nut,amber)
  box(2,23,29,6,oak,gold);r(5,27,23,2,navy)
  ball(16,15,8,8,nut,gold);ball(16,15,6,6,navy,sea)
  r(13,12,3,2,foam);r(12,14,2,3,mint)
  break
 case 'BELL':
  ball(16,6,4,4,amber,gold);oval(16,6,1,2,ink)
  ball(16,15,9,9,oak,gold)
  for(let y=0;y<8;y++){
   const x=7-Math.floor(y*y/12)
   r(x,15+y,33-x*2,1,ink);r(x+1,15+y,31-x*2,1,oak)
   r(x+2,15+y,24-x*2,1,amber);r(x+3,15+y,5,1,gold)
  }
  r(11,11,2,6,white);ball(16,23,13,4,oak,gold);oval(16,24,10,2,nut)
  ball(16,26,3,3,amber,cream)
  break
 case 'BOTTLE':
  box(12,2,8,6,nut,amber)
  ball(16,18,10,8,sea,mint);box(6,17,21,13,sea)
  r(7,16,17,11,mint);r(10,25,13,2,sea);r(8,28,14,1,ice)
  box(12,6,9,8,sea);r(13,7,6,8,mint);box(10,5,13,4,sea,foam)
  r(14,9,2,4,white);r(10,14,3,2,foam);r(9,16,2,8,white)
  if(cargo?.pieLoaded||cargo?.linaAboard){
   const both=cargo.pieLoaded&&cargo.linaAboard
   c.save()
   c.translate(both?5:8,12);c.scale(.5,.5)
   if(cargo.pieLoaded){
    // At half scale keep a whole pixel per pastry window and crust edge.
    c.save();c.scale(2,2)
    ball(8,11,7,3,steel,ice);ball(8,10,6,2,oak,gold)
    box(6,4,5,7,amber,cream);r(8,6,1,2,nut)
    box(5,2,7,4,cream,oak);r(8,3,1,2,nut);r(7,1,3,1,ink)
    c.restore()
   }
   if(both)c.translate(14,0)
   if(cargo.linaAboard)venicePerson(c,'lina',t)
   c.restore()
  }else{
   box(13,17,10,7,cream,white);r(14,18,8,1,oak);ball(18,20,2,2,red)
  }
  break
 case 'HEELS':{
  // A pair of court shoes, staggered so both heel profiles stay visible.
  for(const front of [false,true]){
   c.save()
   c.translate(front?5:1,front?9:0)
   const top=height>0?1:height<0?14:9
   box(1,top+3,4,20-top,plum,red);r(2,21,3,1,gold)
   for(let i=0;i<16;i++){
    const y=top+Math.round((16-top)*Math.min(1,Math.max(0,(i-4)/8)))
    r(1+i,y,1,7,ink)
    if(i>0){r(1+i,y+1,1,5,red);r(1+i,y+1,1,1,coral)}
   }
   ball(17,19,5,3,plum,red);r(13,17,7,1,coral)
   ball(14,16,2,2,gold);r(13,15,2,1,white)
   c.restore()
  }
  break
 }
 case 'PIE DISH':case 'PIE':case 'DISH':{
  const empty=name==='DISH'
  if(name!=='PIE'){
   ball(16,24,12,6,navy,sea)
   ball(16,21,15,5,ice,white);oval(16,21,12,3,steel)
   for(let x=8;x<26;x+=4)r(x,26,2,2,foam)
  }
  if(empty)break
  // Scalloped pastry lid and a tapering tower with cut-out windows.
  ball(16,20,12,5,oak,gold)
  for(let x=6;x<28;x+=4)ball(x,21-Math.floor((16-x)**2/40),2,2,amber,cream)
  for(let i=0;i<12;i++){
   const x=12-Math.floor(i/4)
   r(x,8+i,33-2*x,1,ink);r(x+1,8+i,31-2*x,1,oak)
   r(x+1,8+i,28-2*x,1,amber);r(x+1,8+i,2,1,gold)
  }
  r(15,11,3,3,nut);r(16,15,3,4,nut)
  box(11,5,11,5,nut,amber);r(13,6,3,3,cream);r(17,6,2,3,gold)
  ball(16,4,5,3,oak,gold);box(9,4,15,3,amber,cream)
  break
 }
 case 'GOLDFISH':
  for(const d of [-1,1]){
   rod(10,16,3,16+d*(7+bob),4,coral)
   rod(10,16,2,16+d*3,2,gold)
  }
  ball(17,16,10,9,red,amber);oval(17,19,7,4,gold)
  rod(17,16,12,20+bob,2,coral);ball(23,13,4,4,cream);r(23,12,3,3,ink)
  r(26,18,4,2,coral);oval(28,7-bob,2,2,ice)
  break
 case 'FISH':
  rod(7,15,2,10+bob,3,sea);rod(7,15,2,20+bob,3,sea)
  rod(17,11,13,6,3,sea);ball(17,16,11,8,sea,mint)
  oval(18,19,8,3,cream);r(13,12,2,3,sea);r(17,12,2,3,sea)
  rod(16,16,11,19,2,sea);ball(22,14,2,2,white);r(22,13,2,2,ink)
  line(23,18,27,17,1,ink)
  break
 case 'TANK':case 'AIR TANK':{
  const air=name==='AIR TANK',x=air?12:16
  if(air){
   rod(14,6,23,6,2,slate);rod(23,6,26,11,2,slate)
   rod(26,11,26,21,2,slate);rod(26,21,22,24,2,slate);box(20,21,5,6,steel,ice)
  }
  box(x-3,3,7,7,steel);box(x-5,2,11,4,red,coral)
  ball(x,14,7,7,slate,air?gold:ice);box(x-7,14,15,15,slate)
  r(x-6,13,10,14,air?gold:ice);r(x-4,10,2,16,white)
  for(const y of [14,24])box(x-7,y,15,3,navy)
  if(air){r(x,17,5,7,ink);for(let y=18;y<24;y+=2)r(x+1,y,3,1,mint)}
  break
 }
 case 'HORN':case 'AIR HORN':
  if(name==='AIR HORN'){
   box(4,12,12,17,plum);r(5,13,8,14,red);r(6,14,2,12,coral);box(4,17,12,6,white,cream)
  }else ball(9,15,7,6,navy,slate)
  rod(8,11,17,11,3,amber)
  for(let i=0;i<11;i++){
   const a=2+Math.floor(i*i/16)
   r(i+14,12-a,1,2*a+1,ink);r(i+14,13-a,1,2*a-1,amber);r(i+14,12-a+1,1,2,cream)
  }
  ball(25,12,5,10,gold,nut);oval(25,12,2,6,plum)
  break
 case 'AIR':
  for(let i=0;i<3;i++){
   const x=[19,26,15][i],y=11+i*6,d=i===2?1:-1
   rod(3+i*2,y,x,y,2,ice);rod(x,y,x+2,y+d*3,2,ice)
   rod(x+2,y+d*3,x,y+d*5,2,ice);r(x-2,y+d*5,3,2,foam)
  }
  break
 case 'SPRINGBOARD':case 'DIVING BOARD':case 'PLANK':case 'BOARD':
  if(name==='DIVING BOARD'||name==='SPRINGBOARD'){
   for(const x of [4,12])rod(x,16,x,26,2,steel)
   for(const y of [20,24])rod(5,y,12,y,1,ice)
   rod(6,8,6,15,2,ice);rod(6,8,14,8,2,ice);rod(14,8,14,15,2,ice)
  }
  box(1,13,30,6,nut,cream);r(2,15,28,2,oak);r(5,15,2,2,ink);r(24,15,5,1,amber)
  break
 case 'DIVING':
  ball(7,7,4,4,amber,cream);rod(10,10,19,17,4,sea)
  for(let i=0;i<2;i++){
   rod(18,16,25+i*3,25-i*4,2,amber);rod(12,11,3+i*5,21+i*4,2,cream)
  }
  r(14,28,16,2,mint);r(18,26,8,1,foam)
  break
 case 'DIVING SUIT':case 'SUIT':{
  const dry=name==='DIVING SUIT',y=dry?13:7,cloth=dry?sea:slate
  for(const x of [10,18]){
   rod(x,18,x,27,3,cloth);box(x-1,26,6,4,navy,steel)
   rod(x,y+1,x===10?4:24,19,3,cloth)
  }
  box(9,y,14,22-y,navy);r(10,y+1,10,19-y,cloth)
  if(dry){
   box(9,18,14,4,oak,amber);r(14,19,4,2,gold)
   ball(16,9,9,8,oak,gold);ball(16,9,6,6,amber,navy)
   r(13,6,3,2,foam);r(13,8,1,2,ice);r(18,10,2,2,sea)
  }else{
   for(let i=0;i<6;i++)r(10+i,7+i,12-i*2,1,white)
   r(15,7,2,8,red);r(14,7,4,2,coral)
   for(const v of [15,18])r(15,v,2,1,gold)
  }
  break
 }
 case 'CASE':
  // The lid is up and the lining is empty.
  box(4,3,24,14,nut,amber);box(6,5,20,10,plum);r(8,7,16,5,navy)
  for(const x of [7,21])box(x,14,4,4,gold)
  for(let i=0;i<8;i++){
   const x=4-Math.floor(i/3)
   r(x,16+i,32-x*2,1,ink);r(x+1,16+i,30-x*2,1,i<2?plum:slate)
  }
  box(2,23,28,5,oak,amber);box(12,25,8,4,gold,cream)
  break
 case 'SUITCASE':
  box(10,5,12,8,nut,amber);r(13,8,6,4,ink)
  box(2,10,28,18,nut,amber);r(4,12,24,13,oak);r(3,15,26,2,nut)
  for(const x of [6,22]){r(x,11,3,16,nut);box(x-1,14,5,5,gold,cream)}
  box(12,13,8,10,cream,white);r(15,14,2,7,red);r(14,14,4,2,red)
  break
 case 'MEDAL':
  for(const x of [6,21])rod(x,4,14,15,5,red)
  ball(16,20,10,10,oak,gold);ball(16,20,7,7,amber,gold);star(15,19)
  break
 case 'CROWN':
  for(const x of [4,15,26]){
   rod(x,9,14,21,4,amber);ball(x+1,8,3,3,amber,cream)
  }
  for(let y=0;y<10;y++){
   const x=3+Math.floor(y/3);r(x,y+13,32-x*2,1,ink);r(x+1,y+13,30-x*2,1,gold)
  }
  box(5,21,22,5,amber,cream);ball(16,18,4,4,red,coral)
  for(const x of [9,23])ball(x,18,2,2,sea)
  break
 case 'SUPER':{
  for(const [x,y] of [[15,1],[29,11],[24,28],[6,28],[1,11]]){
   rod(15,16,x,y,3,amber)
  }
  ball(16,16,10,10,red,coral);star(16,16)
  break
 }
 case 'SUPERGLUE':case 'GLUE':{
  // Crimped metal tube, long tapering nozzle, starburst on the stronger grade.
  const strong=name==='SUPERGLUE'
  box(6,27,21,4,steel,ice);box(7,11,19,17,strong?red:sea,strong?coral:mint)
  box(9,8,15,5,steel,white);box(12,5,9,5,red,coral);box(14,0,5,7,red,coral)
  r(15,1,1,5,cream);r(9,14,2,12,strong?coral:mint)
  if(strong){
   for(const [x,y] of [[16,13],[22,17],[20,25],[12,25],[10,17]])line(15,19,x,y,2,gold)
   star(16,19)
  }else{
   line(16,15,13,20,2,cream);line(16,15,18,20,2,cream);oval(16,21,4,3,cream)
  }
  break
 }
 case 'FAST':case 'QUICK':
  for(const x of [10,19]){
   rod(x,6,x+8,15,4,amber);rod(x+8,15,x,24,4,amber)
   line(x+1,6,x+9,15,2,cream);line(x+9,15,x+1,24,2,gold)
  }
  streaks(c,t,16,16)
  break
 case 'DRAWING':
  box(4,3,24,27,cream,white)
  box(2,1,28,5,amber,cream)
  oval(16,16,8,8,navy);oval(16,16,6,6,cream)
  oval(16,16,4,4,navy);oval(16,16,3,3,cream)
  r(6,16,20,1,steel);r(16,7,1,18,steel);r(8,26,16,1,navy)
  break
 case 'RING':
  for(const [a,b,col] of [[15,12,ink],[14,11,oak],[13,9,amber],[11,8,ink],[10,7,steel],[9,6,ink]])
   oval(16,16,a,b,col)
  line(6,10,12,7,2,cream);line(20,25,26,22,2,gold)
  r(1,15,7,2,ink);r(25,15,7,2,ink)
  break
 case 'STEEL':
  // Cut end of a rolled I-beam.
  for(let i=10;i>=0;i--){
   const x=2+i,y=10-Math.round(i*.6)
   box(x,y,18,5,steel,ice);box(x+6,y+4,6,12,slate,steel)
   box(x,y+15,18,5,steel,ice)
  }
  r(9,13,4,14,steel);r(9,13,1,14,ice)
  line(21,5,24,7,2,white)
  break
 case 'WOOL':
  // A loose wad of curled fibres.
  for(const [x,y] of [[8,15],[15,11],[23,14],[9,21],[16,21],[24,20]])ball(x,y,7,6,oak,cream)
  for(const [x,y] of [[8,14],[15,10],[22,13],[25,19],[15,16],[8,20],[17,22]]){
   oval(x,y,5,4,amber);oval(x,y,4,3,white);oval(x+1,y+1,3,2,cream)
   r(x-1,y,3,1,oak);r(x+1,y+1,1,2,oak)
  }
  break
 case 'MEAT':
  // Marbled chop with a round bone.
  rod(17,17,26,6,4,cream)
  for(const [x,y] of [[24,5],[28,8]])ball(x,y,3,3,cream,white)
  ball(13,19,12,10,plum,cream);oval(13,17,10,7,coral)
  oval(10,18,6,5,red);oval(17,15,4,3,red)
  ball(9,18,4,3,cream,white);r(8,17,3,2,nut)
  line(15,21,21,18,1,cream)
  break
 case 'MEATBALLS':
  oval(16,21,16,10,ink);oval(16,20,15,9,white);oval(16,20,13,7,red)
  for(const [x,y] of [[10,16],[22,16],[16,21]]){
   ball(x,y,6,6,nut,oak);oval(x-2,y-2,3,2,amber)
   r(x-1,y+2,5,2,nut);r(x,y-4,2,2,sea);r(x-2,y-5,2,2,mint)
  }
  for(const x of [9,20]){
   r(x,4,2,4,cream);r(x+2,2,2,3,white);r(x,0,2,2,cream)
  }
  break
 case 'FISH BALLS':case 'BALLS':
  for(const [x,y,color,light] of [[16,10,sea,mint],[9,22,red,coral],[23,22,oak,gold]]){
   if(name==='BALLS'){
    ball(x,y,7,7,color,light)
    oval(x-2,y-3,2,1,white);r(x-4,y-2,2,2,white)
    line(x+1,y+4,x+4,y+2,1,light)
   }else{
    const fish=name==='FISH BALLS'
    ball(x,y,7,7,fish?amber:nut,fish?cream:oak)
    for(const [u,v] of [[-3,-3],[2,-2],[-2,2],[3,2]])r(x+u,y+v,2,2,fish?gold:nut)
    r(x-3,y-4,4,2,fish?white:amber);r(x,y,2,2,sea);r(x+1,y-1,2,1,mint)
    if(!fish){r(x-5,y-2,3,6,red);r(x-6,y-2,5,2,coral)}
   }
  }
  break
 case 'MEAT PIE':
  ball(16,21,13,8,nut,amber)
  ball(16,17,14,6,oak,gold)
  for(let x=6;x<28;x+=4)ball(x,18-Math.floor((16-x)**2/40),2,2,amber,cream)
  for(const x of [10,15,20])line(x,14,x+2,11,2,nut)
  rod(16,11,16,6,3,cream)
  for(const x of [14,20])ball(x,5,3,3,cream,white)
  break
 case 'SILVER':
  // Chipped faces with alternating bright and dark reflections.
  for(const [x,y,a,b] of [[15,16,9,10],[9,21,6,6],[22,20,7,7]]){
   ball(x,y,a,b,slate,steel)
   r(x-3,y-b+2,6,4,ice);r(x-3,y-b+2,4,2,'#ffffff')
   line(x+2,y-b+3,x+a-2,y,2,navy)
   line(x-3,y+1,x+1,y+1,2,foam)
  }
  star(23,6+bob)
  break
 case 'MERCURY':case 'QUICKSILVER':
  box(12,1,9,6,nut,amber)
  box(12,6,9,9,sea,mint);box(10,5,13,4,sea,foam)
  r(14,9,2,5,white)
  for(let i=0;i<17;i++){
   const x=12-Math.min(10,Math.floor(i*.85)),y=13+i
   r(x,y,33-x*2,1,ink)
   if(i===16)break
   r(x+2,y,29-x*2,1,sea)
   r(x+3,y,27-x*2,1,mint)
   if(i>=5){
    r(x+3,y,27-x*2,1,i<10?steel:slate)
    r(x+4,y,2,1,foam)
    if(i>9)r(15,y,4,1,steel)
   }
  }
  oval(16,19,6,2,navy);oval(16,18,6,2,ice)
  r(12+bob,17,6,2,'#ffffff');r(19,22,4,2,ice)
  r(6,26,20,1,foam);r(5,28,23,1,sea)
  break
 case 'GOLD':
  for(const [x,y] of [[3,19],[16,19],[10,10]]){
   box(x,y,13,8,oak,gold);r(x+2,y,9,4,amber);r(x+3,y,8,2,cream)
  }
  star(8,10);star(24,6+bob)
  break
 case 'HIGH':case 'LOW':{
  const high=name==='HIGH',y=high?5:25,d=high?1:-1
  rod(4,y,26,y,2,gold);rod(15,y+4*d,15,y+19*d,3,mint)
  for(const x of [8,22])rod(15,y+4*d,x,y+11*d,3,mint)
  break
 }
 case 'HUGE':case 'GIANT':
  for(const x of [7,18]){
   box(x,22,7,8,navy,steel);box(x-1,27,9,4,nut,oak)
  }
  box(6,10,20,15,sea,mint)
  for(const x of [1,24]){
   ball(x+3,14+bob,4,6,navy,sea);box(x,17+bob,7,6,amber,cream)
  }
  box(7,20,18,4,nut);box(13,20,6,4,gold,cream)
  ball(16,8+bob,9,8,nut,oak)
  box(9,4+bob,14,9,amber,cream)
  for(const x of [11,18]){
   r(x,7+bob,3,2,white);r(x+1,7+bob,2,2,ink);r(x-1,5+bob,5,2,nut)
  }
  box(13,9+bob,6,4,coral,amber)
  r(12,13+bob,9,2,cream);r(14,15+bob,5,2,oak)
  break
 case 'MINIATURE':
  box(13,13,6,6,red,coral)
  for(const x of [-1,1])for(const y of [-1,1]){
   const a=15+x*6,b=15+y*6
   rod(a,b,a+x*5,b,2,gold);rod(a,b,a,b+y*5,2,gold)
  }
  break
 }
}

function streaks(c,t,x,y){
 const {r}=tools(c)
 // Three stripes, five pixels apart, each three pixels tall.
 y=Math.max(5,Math.min(24,y))
 for(let i=0;i<3;i++){
  const u=x-15+(Math.floor(t*8)+i*2)%4,v=y+(i-1)*5,w=i===1?13:10
  r(u,v,w,3,ink);r(u,v+1,w-1,1,foam)
 }
}

// Gold freezes the pose. Other finishes share a bounded animation cache.
const castings=new Map(),animatedFrames=new Map()
const palette=colors=>colors.map(hex=>hex.slice(1).match(/../g).map(d=>parseInt(d,16)))
const finishes={
 GOLD:palette([ink,'#623039','#a35424','#d98121','#ffaf23','#ffcf36','#ffe57a','#fff7ba']),
 STEEL:palette([ink,'#152138','#223552','#2d4960','#33415a','#394f65','#50798c','#96bac5','#e0faff']),
 SILVER:palette([ink,navy,slate,'#697498','#99aaca','#bfd9ee','#e1faff','#ffffff']),
 STONED:palette([ink,'#363443','#505262','#626877','#858888','#9c9b99','#b9b8af','#dedbd1']),
 PLASTIC:palette([ink,plum,'#94235f','#c42270','#ed3288','#ff58ae','#ff9aca','#ffd3ff'])
}
function finished(name,height,cargo,t,finish,talking){
 const ramp=finishes[finish],cast=finish===gilding,frames=cast?castings:animatedFrames
 const period=faces.has(name)&&height>0?5/3:Math.PI*2
 const pose=cast?0:Math.floor((t%period)*48/period)
 const key=[name,height,finish,!!cargo?.pieLoaded,!!cargo?.linaAboard,talking,pose].join('/')
 if(!frames.has(key)){
  const c=pixelGrid(new OffscreenCanvas(32,32))
  paint(c,name,pose*period/48,height,cast,cargo,talking)
  const frame=c.getImageData(0,0,32,32),p=frame.data
  for(let i=0;i<p.length;i+=4){
   if(!p[i+3])continue
   const luma=(p[i]*3+p[i+1]*6+p[i+2])/10
   const stripe=(i/4%32+Math.floor(i/128)/2)%15
   const tone=luma<45?0:Math.min(7,2+Math.floor(luma/42)+(stripe<3?2:0))
   // A ninth shade, when present, gives polished metal a narrow glint.
   const glint=tone>0&&stripe<2&&ramp[8]
   p.set(glint||ramp[tone],i)
  }
  c.putImageData(frame,0,0)
  if(frames.size>=256)frames.delete(frames.keys().next().value)
  frames.set(key,c.canvas)
 }
 return frames.get(key)
}

let layer
export function worldSprite(c,word,t=0,cargo,talking=false){
 c.save()
 if(oversized(word)){c.translate(-16,-32);c.scale(2,2)}
 renderWord(c,word,t,cargo,true,talking)
 c.restore()
}
export function veniceActor(c,word,t=0,talking=false){
 worldSprite(c,word,t,undefined,talking)
}
export function veniceWord(c,word,t=0,cargo){
 renderWord(c,word,t,cargo,false,false)
}
function renderWord(c,word,t,cargo,native,talking){
 const parsed=parse(word),traits=parsed.traits
 const base=plainAdjective(parsed.base)
 const giant=oversized(word),small=scale(word)<1,cast=traits.includes(gilding)
 const rate=speed(word),quick=rate>1
 t*=rate
 const h=height(word),shaped=['BRIDGE','DECKHOUSE','HEELS'].includes(base)
 const hazy=faces.has(base)&&(h>0||traits.includes('STONED'))
 const shape=hazy?Math.max(h,1):shaped?h:0
 let sprite
 const finish=materials.find(m=>traits.includes(m))??(!hazy&&traits.includes('STONED')?'STONED':null)
 if(finish)sprite=finished(base,shape,cargo,t,finish,talking&&!cast)
 else{
  layer??=pixelGrid(new OffscreenCanvas(32,32))
  layer.clearRect(0,0,32,32)
  paint(layer,base,t,shape,false,cargo,talking)
  sprite=layer.canvas
 }
 // Full-size portraits share the world sprite. Mark enlarged inventory items at the corners.
 const size=small?16:32,raised=!shaped&&!hazy&&h>0,low=!shaped&&h<0
 const w=low?Math.min(32,size+4):size
 // Reserve space for the chassis before placing the body. Decorations
 // and motion marks stay in the same tile even with stacked modifiers.
 const travelling=traits.includes('TRAVELLING')
 const floor=travelling?26:29
 const sy=Math.min(travelling?26:32,low?Math.round(size*.55):raised?Math.round(size*.72):size)
 const x=Math.floor((32-w)/2),y=raised?0:Math.max(0,floor-sy)
 c.save()
 c.imageSmoothingEnabled=false
 if(raised){
  const {box}=brush(c),span=Math.floor(w*.26)
  for(const u of [16-span,16+span])box(u-1,sy-2,3,32-sy,oak,amber)
  box(13-span,sy-2,span*2+7,4,nut,gold)
 }
 if(travelling){
  const {ball,box}=brush(c)
  box(4,24,24,5,nut,amber)
  for(const x of [7,24]){ball(x,27,4,4,slate,ice);ball(x+Math.round(Math.sin(t*7)),27,2,2,ink,white)}
 }
 c.drawImage(sprite,x,y,w,sy)
 if(traits.includes('STONED')&&!hazy){
  const {ball}=brush(c)
  for(const [x,y,a] of [[6,26,4],[12,28,3],[24,27,5]])ball(x,y,a,a-1,slate,ice)
 }
 if(giant&&!native){
  const {r}=brush(c)
  for(const x of [0,25])for(const y of [0,25]){
   const u=x?29:0,v=y?29:0
   r(x,v,7,3,ink);r(u,y,3,7,ink)
   r(x+1,v+1,5,1,gold);r(u+1,y+1,1,5,gold)
  }
 }
 if(quick)streaks(c,t,16,y+Math.round(sy/2))
 if(base!==parsed.base||traits.some(adj=>adj.startsWith('SUPER '))){
  const {star,ball}=brush(c)
  for(const [x,y] of [[5,5],[26,26]]){
   ball(x,y,4,4,red,coral)
   star(x,y+Math.round(Math.sin(t*5)))
  }
 }
 if(cast){
  const {star}=brush(c)
  star(Math.min(28,x+w-5),Math.max(3,y+6+Math.round(Math.sin(t*3))))
  star(x+2,Math.min(29,y+sy-6))
 }
 c.restore()
}
