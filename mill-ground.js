import {clockTower,distantLight,expressPoster} from './landmark-art.js'
// Fixed 15 × 10 scenes. Bake the varied leaves, stones and roof tiles once.
const cache=new Map()
const ink='#241d31',oak='#713634',bark='#512834',copper='#ac5835',apricot='#e99246',
 honey='#ffd06a',cream='#fff0b0',turquoise='#74d4bf'
function brush(c){
 function r(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)
 }
 function box(x,y,w,h,top,face,edge=ink){
  r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,face);r(x+1,y+1,w-2,1,top)
 }
 function line(x,y,X,Y,color,w=1){
  const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
  for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,color)
 }
 function disc(x,y,d,color){
  for(let i=-d;i<=d;i++){
   const h=Math.round(Math.sqrt(d*d-i*i))
   r(x-h,y+i,2*h+1,1,color)
  }
 }
 function glow(x,y,d,color){
  const g=c.createRadialGradient(x,y,0,x,y,d)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  r(x-d,y-d,2*d,2*d,g)
 }
 return {r,box,line,disc,glow}
}
function set(c,quay){
 const {r,box,line,disc,glow}=brush(c)
 let state=quay?710:314
 const rnd=n=>Math.floor((state=state*16807%2147483647)*n/2147483647)
 const pick=a=>a[rnd(a.length)]
 const green=['#273e43','#285147','#487244','#78933d','#b3ae46','#ebc454']
 const orange=['#452838','#6a3933','#99482e','#c25f2a','#ee902b','#ffd066']
 function bush(x,y,d,colors=green){
  for(let j=0;j<6;j++){
   const a=d-j*d*.11
   for(let i=0;i<42;i++){
    const angle=rnd(629)/100,rad=Math.sqrt(rnd(100)*.01)*a
    const l=x+Math.sin(angle)*rad+j*.8,h=y+Math.cos(angle)*rad*.65-j*d*.14
    const w=2+rnd(5)
    r(l-2,h,w,3,colors[j]);r(l,h-1,2,5,colors[j])
   }
  }
  for(let i=0;i<d;i++)r(x+rnd(d)-d*.35,y-rnd(d),2,1,pick([colors[2],colors[5],honey]))
 }
 function tree(x,y,d,colors){
  r(x-d,y-5,2*d,9,'#16263954')
  box(x-6,y-d,13,d+1,copper,bark);r(x,y-d,4,d,oak);r(x+3,y-d,1,d,copper)
  for(const s of [-1,1]){
   line(x,y-13,x+s*14,y-28,ink,4)
   line(x,y-13,x+s*14,y-28,oak,2)
   line(x,y-7,x+s*10,y,oak,2)
  }
  bush(x-d*.48,y-d-5,d*.74,colors);bush(x+d*.45,y-d-9,d*.82,colors)
  bush(x,y-d*1.72,d*.91,colors)
 }
 function flower(x,y){
  r(x,y,1,5,'#546d39');r(x+1,y+2,2,1,'#a5ac44')
  const petal=pick([cream,'#f9b062','#ed7354','#d4c0dc'])
  r(x-2,y-1,5,2,petal);r(x-1,y-2,3,4,petal);r(x,y-1,1,2,'#d9762a')
 }
 function post(x,y){
  box(x-4,y-8,9,15,apricot,oak);r(x-2,y-4,2,9,copper)
  box(x-5,y-10,11,7,honey,copper);r(x-2,y-8,5,2,oak)
 }
 function lantern(x,y){
  box(x-4,y-8,9,20,copper,oak)
  box(x-6,y-17,13,12,honey,'#e98532')
  r(x-3,y-15,7,8,cream);r(x,y-15,1,8,apricot)
  box(x-8,y-20,17,5,apricot,bark);box(x-4,y-23,9,4,honey,copper)
  glow(x,y-11,28,'#ffb6366a')
 }
 function brick(x,y,w,h){
  box(x,y,w,h,pick(['#eaae73','#d59260','#b68165']),pick(['#825563','#966762','#a9674d','#80525c']),'#462e40')
  r(x+1,y+2,2,h-4,'#ffc0794a')
  for(let i=0;i<4;i++)r(x+2+rnd(w-5),y+2+rnd(h-3),2,1,'#4427365b')
 }
 const shore=quay?320:480
 // Grass and hard-packed stone. The three footways meet at the central crossing.
 for(let j=0;j<10;j++)for(let i=0;i<shore/32;i++){
  const x=i*32,y=j*32
  const path=j===5||i===7&&j>=3||quay&&i>=8&&j===4||!quay&&(i===5||i===9)&&j>=3&&j<5
  const field=path?['#c98e57','#ce975b','#c9915b']:['#7c9349','#809548','#7f9141','#798c42']
  r(x,y,32,32,pick(field))
  r(x,y,1,32,'#381e3728');r(x,y,32,1,'#381e3728')
  r(x+1,y+1,30,1,'#ffde8d36');r(x+1,y+2,1,29,'#ffde8d18')
  for(let n=0;n<36;n++){
   const a=x+rnd(29),b=y+rnd(31)
   const color=path?pick(['#653a393e','#ffcc7980','#92513852']):pick(['#b3b148','#aeb644','#547544','#607941'])
   r(a,b,rnd(4)+1,1,color)
   if(!path&&!rnd(4)){r(a,b-2,1,2,color);r(a+2,b-1,1,2,color)}
  }
  if(path)for(let k=0;k<4;k++){
   const a=x+1+rnd(21),b=y+3+rnd(25)
   r(a,b,6,3,'#a76d4b');r(a+1,b-1,6,3,'#d69d63');r(a+2,b-1,4,1,'#f5bc73')
  }
 }
 for(let i=0;i<100;i++){
  const x=rnd(shore-8),y=64+rnd(226)
  if(y>150&&y<201||x>207&&x<273)continue
  if(x<55||x>shore-46||y<85||y>270)flower(x,y)
 }
 // Back ridge and riverbank, with dense clusters only on blocked edge tiles.
 for(let x=0;x<shore;x+=22)tree(x,42+rnd(15),19+rnd(13),rnd(3)?green:orange)
 for(let y=64;y<306;y+=18){
  if(y>141&&y<208)continue
  for(const x of quay?[7]:[7,469]){
   if(y!==208&&!rnd(3))tree(x,y,18+rnd(5),rnd(2)?green:orange)
   bush(x,y,17+rnd(6),rnd(5)?green:orange)
  }
 }
 for(let x=0;x<shore;x+=19){
  if(x>=207&&x<=270)continue
  bush(x,313+rnd(12),18+rnd(10),rnd(3)?green:orange)
 }
 for(const x of quay?[16]:[16,464]){lantern(x,145);lantern(x,218)}
 for(const x of [206,274])lantern(x,306)
 if(quay){
  // Stone-and-iron parapet, wooden bollards and patches of trailing ivy.
  for(let j=0;j<2;j++)for(let x=16-10*j;x<320;x+=20)brick(x,42+j*10,21,11)
  for(let x=17;x<320;x+=18)box(x,39,19,7,'#ffd57b','#aa6851',bark)
  for(const x of [30,107,196,293]){brick(x,34,17,30);brick(x-2,30,21,9)}
  for(const x of [58,125,174,225,279]){
   bush(x,39,10)
   for(let j=0;j<20;j++)r(x-4+rnd(8),41+j,3,2,pick(green.slice(1,5)))
  }
  lantern(115,43);lantern(301,43)
  expressPoster(c,80,32)
  for(let x=320;x<480;x++){
   const d=x-320
   r(x,0,1,320,d<4?'#192a42':d<12?'#21465f':d<26?'#225968':d<48?'#276b7b':'#28768a')
  }
  for(let i=0;i<1300;i++){
   const x=321+rnd(160),y=rnd(320)
   r(x,y,1+rnd(16),1,pick(['#17446560','#b8e3b322','#14294750','#68c9be50']))
  }
  for(let y=-2;y<320;y+=13){
   brick(314,y,8,14);r(321,y+1,2,11,'#172a43')
   if(y>=120&&y<191)continue
   if(!rnd(3))bush(311,y,8)
   for(let i=0;i<6;i++)r(318+rnd(7),y+rnd(13),2,2+rnd(5),pick(green.slice(1,5)))
  }
  for(let i=0;i<240;i++){
   const y=rnd(320)
   r(404+rnd(52)-rnd(49),y,rnd(16)+2,1,pick(['#ffd36a5b','#ffe09645','#fff3bf36']))
  }
  glow(407,10,117,'#ffcc6d6c')
  for(let x=318;x<354;x+=7)box(x,128,8,66,honey,copper)
  for(const x of [322,346])for(const y of [129,195])post(x,y)
 }else{
  // Plastered mill with glazed clerestory, red roof and a spillway through the foundation.
  r(92,88,266,16,'#28173047')
  box(96,14,256,82,apricot,'#f5b960')
  for(let y=69;y<96;y+=9)for(let x=96;x<352;x+=16)brick(x,y,17,10)
  for(let x=96;x<=344;x+=31){
   box(x,28,8,46,apricot,oak)
   r(x+2,29,1,41,copper)
   line(x+6,53,x+25,32,oak,4)
  }
  for(const y of [31,63])box(93,y,262,8,apricot,oak)
  for(const x of [112,208,316]){
   box(x,35,22,25,honey,oak);box(x+2,37,18,21,copper,'#fff09c')
   r(x+3,39,16,6,honey);r(x+9,37,3,21,bark);r(x+2,46,18,3,bark)
   box(x-3,58,27,5,apricot,oak);glow(x+10,45,24,'#ffbf4777')
  }
  // Individually shaded stepped shingles.
  for(let j=0;j<6;j++){
   const y=j*6-4
   for(let x=99-j*3+(j%2)*4;x<345+j*3;x+=12){
    box(x,y,13,9,'#f7a353',pick(['#b64c36','#c95634','#d16a34','#af4234']),'#69293a')
    r(x+2,y+2,2,4,'#ff976654');r(x+1,y+7,11,1,'#7f2935')
   }
  }
  box(83,31,283,7,apricot,bark);r(85,33,279,1,copper)
  box(161,9,31,20,copper,'#37303a')
  r(164,13,25,11,'#ffbf52');r(176,12,2,14,bark)
  for(let i=0;i<14;i++){
   r(176-i*2,i,3+i*4,4,ink);r(176-i*2+1,i,1+i*4,2,'#cd6137')
  }
  // Water falls through an elevated wooden race behind the wheel, then under a grate.
  box(150,37,52,59,copper,bark);r(155,41,42,53,'#18415a')
  for(let x=157;x<196;x+=4)r(x,44,4,48,pick(['#36859a','#49abac','#277296']))
  for(const x of [149,195])box(x,36,8,57,apricot,oak)
  box(148,39,56,7,honey,copper)
  for(let x=154;x<200;x+=5)box(x,89,4,9,'#b5a080','#404357')
  box(149,94,54,4,'#908579','#434158')
  box(151,76,50,8,apricot,oak)
  disc(176,80,11,ink);disc(176,80,9,'#785858');disc(176,80,7,'#372a36')
  disc(176,80,5,'#e5af62');disc(176,80,3,'#774337')
  r(174,77,5,2,cream)
  // Exposed gear case and twin brass flour hoppers.
  box(229,40,52,39,apricot,bark);box(232,43,46,33,copper,ink)
  box(284,38,39,36,copper,bark)
  for(let j=0;j<20;j++){
   const n=Math.floor(j*.62)
   r(287+n,43+j,34-n*2,1,ink);r(289+n,43+j,30-n*2,1,copper);r(293+n,43+j,4,1,'#ffc768')
  }
  box(287,41,34,5,honey,copper);box(298,60,13,7,honey,oak)
  box(286,88,37,8,honey,copper);box(290,85,29,5,'#ffdd8d',oak)
  for(const x of [288,317])box(x,71,4,18,apricot,bark)
  for(const x of [100,348])lantern(x,70)
  glow(317,31,84,'#ffad373d')
 }
}
export function water(c,t,offset=0){
 const {r}=brush(c)
 r(0,0,480,320,'#276e80')
 for(let i=0;i<580;i++){
  const x=(i*127+13*Math.sin(i*7)+t*5+1440-offset)%480,y=(i*79+t*6)%320
  r(x,y,3+i%16,1,i%4?'#72c6c474':'#e3f5be99')
 }
}

// A broad, flat cable ferry. The forward helm and stern capstan stay
// in the same deck coordinates at both landings and in transit.
export function ferry(c,t,x,offset=x===0?800:0){
 const {r,box,line,disc,glow}=brush(c)
 const light=Math.round(346-330*offset/800)
 distantLight(c,light,40)
 clockTower(c,light+32,44,true)
 c.save();c.translate(x,0)
 const wheel=(a,b,radius,phase)=>{
  disc(a,b,radius+2,ink);disc(a,b,radius,honey);disc(a,b,radius-2,bark)
  for(let j=0;j<8;j++){
   const k=phase+j*Math.PI/4
   line(a,b,a+(radius+3)*Math.cos(k),b+(radius+3)*Math.sin(k),apricot,2)
  }
  disc(a,b,4,ink);disc(a,b,2,cream)
 }
 for(let y=41;y<265;y++){
  const w=Math.min(62,Math.round(9+Math.sqrt(70*(y-41))),Math.round(23+Math.sqrt(55*(265-y))))
  r(64-w,y+9,w*2,1,'#12254377')
  r(64-w,y,w*2,1,ink)
  for(const [d,color] of [[2,'#9b3336'],[6,cream],[9,'#27606a'],[12,bark],[14,y%8?y%3?'#bd663c':'#cc7641':oak]]){
   if(w>d)r(64-w+d,y,(w-d)*2,1,color)
  }
 }
 for(let x=16;x<=102;x+=8)box(x,148,9,47,honey,'#df9350',oak)
 for(const x of [0,109])for(let y=158;y<192;y+=6)box(x,y,20,7,honey,copper,oak)
 for(const x of [12,115])for(const y of [89,138,209]){
  box(x-4,y,9,10,honey,bark)
  disc(x,y,5,ink);disc(x,y,3,cream)
 }
 box(60,12,6,56,honey,oak)
 for(let i=0;i<37;i++){
  const y=17+Math.sin(t*4+i*.2)*2
  r(66+i,y,1,16-Math.floor(i/3),'#ab3036')
  r(66+i,y+1,1,12-Math.floor(i/3),'#ff6650')
  if(i<15)r(66+i,y+5,1,2,honey)
 }
 box(18,60,92,9,honey,oak)
 for(let i=0;i<12;i++)box(20+i*7,64,8,10,i%2?cream:turquoise,i%2?'#eeb867':'#278586',bark)
 for(const x of [20,105]){
  box(x-4,78,10,14,honey,cream);glow(x,84,20,'#ffb23b99')
  disc(x,231,9,ink);disc(x,231,7,cream);disc(x,231,4,oak)
  for(const d of [-7,4])r(x+d,229,4,5,'#dc4640')
 }
 wheel(73,108,11,.3*Math.sin(t*3))
 const start=311-offset-x,end=934-offset-x
 for(let i=0;i<4;i++)r(start,222+i,end-start,1,[ink,honey,copper,bark][i])
 for(let i=start;i<end;i+=8)r(i,223,2,2,oak)
 for(const a of [start,end]){
  box(a-5,211,12,20,honey,oak);box(a-7,209,16,8,cream,copper)
  for(const b of [219,222,225])r(a-6,b,14,2,honey)
 }
 box(64,213,27,18,honey,oak)
 wheel(76,220,15,(offset+x-352)/15)
 c.restore()
}
export function riverside(c,room,t=0,powered=false,boatHere=false){
 const quay=room==='quay'
 if(!cache.has(room)){
  const bg=new OffscreenCanvas(480,320)
  set(bg.getContext('2d'),quay)
  cache.set(room,bg)
 }
 c.drawImage(cache.get(room),0,0)
 const {r,disc,line}=brush(c)
 if(quay){
  for(let i=0;i<118;i++){
   const x=330+i*23%145+Math.sin(t*2+i)*3,y=(t*8+i*53)%320
   if(x<420&&y>117&&y<205)continue
   r(x,y,3+i%11,1,i%3?'#8cdbc9a6':'#ffe094bc')
  }
  if(boatHere)ferry(c,t,352)
 }else{
  for(let i=0;i<16;i++){
   const y=46+(t*41+i*31)%43
   if(y<72)r(158+i*29%36,y,1,5,i%2?cream:turquoise)
  }
  for(const [x,y,d,sign] of [[246,60,11,1],[266,58,7,-1]]){
   const angle=powered?t*sign*12/d:0
   disc(x,y,d,bark);disc(x,y,d-1,apricot);disc(x,y,d-3,ink)
   for(let j=0;j<12;j++){
    const a=angle+j*Math.PI/6,dx=Math.cos(a),dy=Math.sin(a)
    r(x+d*dx-1,y+d*dy-1,3,3,honey)
    if(j%2===0)line(x,y,x+(d-3)*dx,y+(d-3)*dy,copper,2)
   }
   disc(x,y,3,apricot);disc(x,y,1,cream)
  }
  if(powered)for(let i=0;i<11;i++)r(301+i*3%7,67+(t*30+i*7)%17,1,2,cream)
 }
}
