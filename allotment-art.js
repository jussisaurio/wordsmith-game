import {scenery} from './scenery.js'

const garden=scenery(c=>{
 const ink='#16182c',shade='#30314a',iron='#535974',steel='#919cb8',
       frost='#adc9da',snow='#f4f9ef',fir='#21434a',leaf='#477675',
       wood='#784438',pine='#bb7651',brass='#cc904f',gold='#ffd77d'
 function r(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/(b+.2)**2))
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 c.save()
 // The line runs just beyond the allotment fence.
 r(0,0,480,320,shade)
 for(let i=0;i<420;i++)r(i*71%480,i*37%47,2+i%4,2,i%3?iron:steel)
 for(let x=0;x<480;x+=12){
  r(x,1,7,37,ink);r(x+1,2,5,34,'#725254')
  for(const y of [5,29])r(x+2,y,3,5,ink)
 }
 for(const y of [8,28]){
  r(0,y,480,6,ink);r(0,y,480,3,steel);r(0,y,480,1,snow)
 }
 r(0,40,480,67,ink)
 for(let x=0;x<480;x+=12){
  const y=42+(x*7%5)
  r(x,y,11,57,'#534052');r(x,y,2,57,'#725667')
  r(x,y-2,12,6,frost);r(x,y-3,12,4,snow)
  r(x+4,56,2,2,ink)
 }
 r(0,89,480,8,ink);r(0,89,480,4,wood);r(0,89,480,1,pine)
 r(0,101,480,26,'#677890')
 for(let i=0;i<84;i++)r(i*77%480,102+i*13%23,4+i%9,2,steel)
 // Bunting tied to the fence posts.
 for(let x=48;x<=432;x+=96){
  r(x-5,35,11,78,ink);r(x-4,38,7,70,wood);r(x-4,38,2,70,pine)
  r(x-7,35,15,6,ink);r(x-7,33,15,4,snow)
  if(x===432)break
  const cord=i=>37+13*Math.sin(i*Math.PI/96)
  for(let i=0;i<96;i++)r(x+i,cord(i),1,2,ink)
  for(let k=0;k<5;k++)for(let j=0;j<7;j++){
   const i=12+k*18
   r(x+i-6+j,cord(i)+2+j*2,13-j*2,2,[gold,'#c44553',frost][k%3])
  }
 }
 // The ridges follow the walking grid. Keep the clods still under the snow.
 let seed=183
 function pick(n){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return Math.floor(seed*n/4294967296)
 }
 const earth='#543637',loam='#38252b',ridge='#754c41',trail='#89634e'
 r(32,128,416,160,loam)
 for(let y=128;y<288;y+=32){
  for(let x=32;x<448;x+=4){
   const lip=y+2+pick(3)
   r(x,lip,4,y+30-lip,earth)
   r(x,lip,4,3+pick(5),ridge)
   r(x,y+26+pick(4),4,3,loam)
   if(pick(3))r(x,lip,3,1,'#986853')
  }
 }
 // Foot traffic between the gate, the exhibits and the beds.
 for(let x=32;x<448;x+=4){
  const y=166+2*Math.sin(x/33)+pick(4)
  r(x,y-2,4,21,ridge);r(x,y,4,15+pick(4),trail)
 }
 for(let y=128;y<288;y+=4){
  const x=231+Math.sin(y/23)*2+pick(4)
  r(x,y,14+pick(4),4,trail)
 }
 for(const x of [112,368]){
  oval(x,208,13,5,loam)
  for(let i=-13;i<14;i+=3){
   const y=215-Math.abs(i)/3+pick(3)
   r(x+i,y,3,2,pick(2)?ridge:earth)
   r(x+i,y-1,2,1,pick(2)?'#986853':ridge)
  }
 }
 for(let i=0;i<1050;i++){
  const x=32+pick(413),y=129+pick(156)
  if(i%4===0){
   r(x,y,3,2,loam);r(x,y-1,2,1,'#936552')
  }else r(x,y,1+pick(3),1,i%3?'#1e182448':'#ffe6c140')
 }
 for(let x=64;x<448;x+=32)for(let y=128;y<288;y+=32){
  r(x-1,y,2,32,'#22152150')
  r(x-2,y+2,4,2,loam)
  r(x,y+4,2,1,'#bf9076')
 }
 for(let y=160;y<288;y+=32)r(224,y,32,1,'#39233088')
 function drift(x,y){
  const w=2+pick(6)
  oval(x,y,w,3,'#798398');oval(x,y-1,w,2,frost)
  r(x-2,y-3,3+pick(3),1,snow)
 }
 for(let x=32;x<448;x+=6){
  if(pick(3))drift(x,127+pick(4))
  if(pick(4))drift(x,286+pick(5))
 }
 for(let y=131;y<287;y+=6){
  if(pick(3))drift(31+pick(4),y)
  if((y<160||y>192)&&pick(3))drift(446+pick(5),y)
 }
 function hedge(x,y){
  r(x-16,y-16,32,32,ink)
  for(let i=0;i<5;i++){
   const a=x-8+(i*13+x+y*2)%17,b=y-8+(i*7+x*3+y)%17
   oval(a,b,8,7,fir);oval(a-1,b-3,7,4,leaf)
   oval(a-2,b-5,6,3,frost);r(a-5,b-8,7,2,snow)
  }
 }
 for(const x of [16,464])for(let y=112;y<288;y+=32)if(x!==464||y!==176)hedge(x,y)
 for(let x=16;x<480;x+=32)hedge(x,304)
 for(const x of [48,80,208,240,272,400,432])hedge(x,112)
 for(let x=448;x<480;x+=8){
  r(x,160,7,32,iron);r(x,160,2,32,steel)
 }
 for(const y of [149,209]){
  r(454,y-10,19,21,ink);r(456,y-8,15,16,iron);r(457,y-7,3,14,steel)
  r(453,y-11,21,6,ink);r(453,y-12,21,3,frost)
  oval(463,y-17,6,6,ink);oval(463,y-18,5,5,brass);oval(462,y-20,3,2,gold)
 }
 // Equally grand velvet plinths, whatever the size of the entry.
 for(const x of [144,336]){
  oval(x,123,33,4,shade)
  r(x-26,105,53,19,ink);r(x-24,106,49,16,'#772442')
  for(let i=-22;i<24;i+=7)r(x+i,109,3,11,'#aa3856')
  r(x-25,120,51,2,brass);r(x-29,100,59,11,ink)
  r(x-28,101,57,7,'#cd5260');r(x-28,108,57,2,gold)
  oval(x,104,x===144?10:25,3,'#582139')
 }
 oval(144,98,8,7,ink);oval(144,98,7,6,'#a32a38')
 oval(143,97,6,5,'#fc4940');r(139,95,3,2,'#ffb681')
 r(139,92,11,2,fir);r(143,88,2,7,fir);r(142,92,4,2,'#85aa58')
 // Curled stem and deeply ribbed pumpkin.
 r(331,59,8,13,ink);r(324,56,11,8,ink);r(325,57,9,5,leaf);r(332,60,5,10,leaf)
 r(325,57,5,2,frost);r(332,60,2,7,'#85aa58')
 for(const d of [-15,15,-9,9,0]){
  const y=86+Math.round(Math.abs(d)/5),h=20-Math.abs(d)/3
  oval(336+d,y,12,h,ink);oval(336+d,y,10,h-1,'#ae4122')
  oval(335+d,y-2,9,h-4,'#ed7423');oval(334+d,y-5,7,h-8,'#ffab3d')
  r(332+d,y-h+5,4,2,gold)
 }
 for(const [x,medal,digit] of [[162,frost,['###','..#','###','#..','###']],[351,gold,['.#.','##.','.#.','.#.','###']]]){
  for(const d of [-1,1])for(let i=0;i<12;i++)
   r(x-3+d*(3+i/4),106+i,7,1,'#364797')
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   oval(x+8*Math.cos(a),101+8*Math.sin(a),3,3,'#243567')
  }
  oval(x,101,8,8,ink);oval(x,101,7,7,medal)
  digit.forEach((row,j)=>[...row].forEach((p,i)=>{
   if(p==='#')r(x-3+i*2,96+j*2,2,2,ink)
  }))
 }
 c.restore()
})
export function allotment(c,t=0){
 c.drawImage(garden(),0,0)
 c.save()
 c.fillStyle='#ffffffaa'
 for(let i=0;i<48;i++)c.fillRect(Math.round((i*73+Math.sin(t+i)*4+480)%480),Math.round((i*47+t*9)%320),2,1)
 c.restore()
}
