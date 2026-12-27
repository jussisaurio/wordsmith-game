import {tools,locomotive} from './works-art.js'

const ink='#19172f',plum='#412d50',rose='#a55062',peach='#ff9666',
 gold='#ffd276',ivory='#fff6ca',foam='#8cd8d7'

function gull({r,oval,line},t){
 const nod=Math.round(3*Math.max(0,Math.sin(t*2)-.5))
 for(const x of [331,338]){
  r(x,148,2,7,peach);r(x-3,154,5,2,gold)
 }
 line(340,143,349,139,3,ink)
 oval(336,145,12,7,ink);oval(336,145,10,6,ivory)
 oval(339,144,8,4,'#819bb2');r(336,141,8,1,'#c9e8e4')
 line(340,146,349,141,2,ink)
 oval(328,137+nod,6,7,ink);oval(328,137+nod,5,6,ivory)
 r(325,140+nod,7,6,ivory)
 r(315,138+nod,10,4,ink);r(316,139+nod,8,2,gold)
 r(326,135+nod,2,Math.sin(t*3)>.96?1:3,ink)
}

export function rocks(c,t=0,offset=0){
 const b=tools(c),{r,oval,line,glow}=b
 for(const [y,col] of [[0,'#303567'],[30,'#675089'],[54,'#b55d85'],[71,'#ed836b'],[88,'#ffc177'],
  [100,'#276887'],[121,'#205079'],[144,'#194066'],[181,'#132343']])r(0,y,480,320-y,col)
 for(let i=0;i<78;i++)r(i*89%480,i*31%54,1,1,ivory)
 oval(275,45,21,21,ivory);glow(275,45,54,'#ffd68088')
 for(let i=0;i<23;i++)r(i*83%456,42+i*13%43,15+i*2,2,'#ffd7af99')
 // Across the channel, the lantern shines out over the water.
 for(let i=0;i<154;i++){
  const h=Math.floor(i*.12)
  r(177+i,48-h,1,1+h*2,'#fff6b644')
 }
 for(let i=0;i<42;i++){
  const w=6+Math.floor(i/9)
  r(177-w,56+i,2*w+1,1,ink)
  r(178-w,56+i,2*w-1,1,i%20<10?ivory:'#df4035')
  r(178-w,56+i,4,1,'#41193755')
 }
 for(const y of [60,80])r(176,y,3,5,ink)
 r(176,31,2,11,ink)
 for(let i=0;i<8;i++)r(176-i,35+i,2*i+2,1,ink)
 r(170,42,15,12,ink);r(172,44,11,8,ivory);r(167,52,21,4,ink)
 glow(177,48,20,'#ffec7eee')
 for(let i=0;i<15;i++){
  const h=1+i*13%5+Math.floor(6*Math.sin(i*Math.PI/14))
  r(125+i*7,100-h,14,h,ink)
 }
 r(125,99,114,1,ink)
 for(let i=0;i<420;i++){
  const x=i*79%480+4*Math.sin(t*2+i),y=100+i*31%219
  if(y>106||x<125||x>238)r(x,y,3+i%12,1,Math.abs(x-270)<22?gold:'#73cceb75')
 }
 for(let i=0;i<48;i++){
  const y=101+i*23%54
  r(270+Math.sin(i*9+t*2)*(y-80)*.4,y,3+i%9,1,i%3?gold:ivory)
 }
 for(const [x,y] of [[321,41],[342,27],[359,38],[117,65]]){
  const v=y+3*Math.sin(t*2+x)
  for(const d of [-1,1])line(x,v,x+6*d,v-3+Math.sin(t*3+y)*2,2,ink)
 }
 // Split basalt, with sunset catching the broken edges.
 function crag(x,y,w,h,lean){
  for(let i=0;i<h;i++){
   const k=Math.floor(w*(.18+.82*i/h)),u=x+Math.floor(lean*i/h)
   r(u-k,y+i,2*k+1,1,ink)
   r(u-k+1,y+i,k,1,plum)
   r(u-k+1,y+i,1+Math.floor(k*.33),1,rose)
   r(u-k,y+i,i<3?k*2:2,1,i<3?gold:peach)
   if(i%13<3)r(u-k,y+i,Math.floor(k*.52),1,ink)
  }
 }
 for(const a of [[420,23,54,137,-22],[468,45,44,118,-14],[392,77,32,83,-15],[451,110,39,72,-5],
  [130,111,24,49,10],[156,129,28,31,10],[336,155,15,6,0],[12,129,21,191,-9],[474,113,26,207,0]])crag(...a)
 for(const x of [116,375]){
  for(let i=0;i<20;i++){
   const p=(t*.7+i*.37)%1
   oval(x+Math.sin(i*5)*22*p,154-55*p*(1-p)*(i%4),i%3+1,1,p<.6?ivory:foam)
  }
 }
 // Sea wall and salt-stained paving.
 r(30,157,420,145,ink)
 for(let x=32;x<448;x+=32){
  r(x,158,31,4,peach);r(x,158,31,1,ivory)
  r(x,287,30,10,plum);r(x,288,6,9,rose)
  for(let y=160;y<288;y+=32){
   const i=(x*17+y*23)%41
   r(x,y,31,31,['#61415b','#6d455d','#67425b'][i%3])
   r(x+1,y,29,1,'#a96573');r(x,y+1,1,28,'#89516b')
   r(x+3+i%17,y+5+i%21,6,1,'#49344f')
   r(x+7+i%13,y+4+i%21,3,1,'#9b5b69')
  }
 }
 for(let i=0;i<90;i++)r(260+Math.sin(i*5)*i*.67,161+i*7%126,6+i%17,1,'#ffb17636')
 for(let i=0;i<29;i++){
  const x=i*17,y=294+(i*i*7+i*19)%23
  crag(x,y,21,27,6)
  r(x-5+Math.sin(i+t*2)*3,y+7,9+i%8,1,foam)
 }
 r(0,132,112,26,ink)
 for(let i=0;i<112;i+=14)r(i,132,9,26,'#ac5337')
 for(const y of [131,150]){r(0,y,113,6,'#60768b');r(0,y,113,1,'#a4c4c6')}
 locomotive(c,t,offset-225)
 gull(b,t)
}
