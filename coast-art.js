import {clockTower} from './landmark-art.js'
import {tools,locomotive} from './works-art.js'
import {plateHolder} from './museum-camera.js'
import {thumbnail} from './slide-art.js'

const ink='#19172f',navy='#302953',cedar='#ac5337',copper='#d87740',
 brass='#ed9b47',gold='#ffd276',ivory='#fff6ca',steel='#60768b',silver='#a4c4c6'

const aim={rocks:200,ship:415}
function skyline({r,oval,line,glow},beam,t){
 const x=aim[beam]
 glow(x,83,60,'#ffec93ee')
 for(let i=128;i<=x;i++){
  const p=(i-128)/(x-128),y=30+47*p,h=Math.round(3+p*21)
  r(i,y-h,1,2*h,'#fffba86b')
  r(i,y-h,1,1,'#fffcb786')
  r(i,y-h*.45,1,h,'#fffed036')
  r(i,y+h,1,1,'#fffcb786')
 }
 // Rock faces and gulls.
 for(const [u,w,a] of [[205,14,39],[190,18,24],[219,12,16],[178,8,9]]){
  for(let i=0;i<a;i++){
   const k=Math.round(w*(.32+.68*i/a))
   r(u-k,100-a+i,k*2,1,ink)
   if(beam==='rocks'){
    r(u-k,100-a+i,k,1,'#c36c59')
    r(u-k,100-a+i,2+Math.floor(k/3),1,i<3?ivory:gold)
    r(u,100-a+i,k-2,1,'#6a445e')
   }
  }
 }
 for(const [u,v] of [[189,60],[201,53],[178,66]]){
  const y=v+Math.round(2*Math.sin(t*3+u))
  line(u-4,y,u,y+2,1,ink);line(u,y+2,u+4,y,1,ink)
 }
 // A paddle steamer.
 const ship=beam==='ship'
 for(let i=0;i<8;i++)oval(409+i*5,63-i*2+Math.sin(i+t),4+i,3+i%3,'#49355a99')
 for(let i=0;i<11;i++)r(372+i,89+i,89-i*2,1,ship&&i<3?gold:ink)
 for(const u of [401,422]){
  r(u,63,10,19,ink);r(u-1,61,12,4,ink)
  if(ship){r(u+1,65,8,11,'#cc4636');r(u+1,69,8,4,ivory)}
 }
 for(let i=0;i<2;i++){
  const u=385+8*i,v=82-8*i
  r(u-2,v,68-16*i,9,ink)
  if(ship){
   r(u-1,v+2,66-16*i,6,ivory)
   for(let j=0;j<10-i*3;j++)r(u+6*j,v+3,4,4,navy)
  }
 }
 oval(415,91,9,9,ink)
 if(ship){oval(415,91,8,8,cedar);oval(415,91,5,5,gold);oval(415,91,3,3,ink)}
}

// Frame the same shoreline the player sees through the viewfinder.
export function coastalPrint(c,subject,x,y,w,h){
 c.save()
 c.beginPath();c.rect(x,y,w,h);c.clip()
 c.translate(x,y);c.scale(w/120,h/64);c.translate(60-aim[subject],-43)
 const b=tools(c)
 for(const [v,color] of [[43,'#675089'],[58,'#b55d85'],[79,'#ed836b'],[91,'#ffc177'],[100,'#205079']])
  b.r(0,v,480,108-v,color)
 skyline(b,subject,0)
 for(let i=0;i<36;i++)b.r(aim[subject]-60+i*31%120,100+i%7,4+i%6,1,i%3?steel:gold)
 c.restore()
}

function pier({r,oval,line}){
 r(32,144,416,158,ink)
 for(let row=0;row<8;row++)for(let col=0;col<13;col++){
  const x=32+col*32,y=160+row*16
  r(x,y,32,16,'#552f39')
  for(let j=0;j<2;j++){
   const v=y+8*j
   r(x+1,v,31,7,['#99553e','#99543b','#8f4839','#a15a40'][(row+col*3+j)%4])
   r(x+1,v,31,1,'#d28650')
   r(x+4+(col*7+row*5+j*3)%13,v+4,11,1,'#71373375')
  }
  r(x+2,y+2,2,2,'#59303a')
 }
 for(const y of [146,288]){
  r(32,y,416,12,'#713438');r(32,y,416,6,cedar);r(32,y,416,2,brass)
  for(let x=36;x<448;x+=16)r(x,y+3,2,2,ink)
 }
 for(const x of [23,446]){
  for(let y=149;y<279;y+=64){
   for(let i=0;i<64;i++)r(x+6+6*Math.sin(i*Math.PI/64),y+i,3,2,brass)
  }
 }
 for(const x of [28,128,255,353,451])for(const y of x===28||x===451?[149,213,277]:[291]){
  r(x-8,y,17,29,ink);r(x-6,y,9,24,'#7c3c39');r(x-5,y,3,20,cedar)
  for(let i=0;i<3;i++)line(x-8,y+5+3*i,x+6,y+7+3*i,2,i===1?gold:copper)
  oval(x,y,9,5,ink);oval(x,y,7,3,brass);oval(x,y,4,2,cedar)
 }
}

function equipment(c,b,beam,{plate,subject},elapsed,motion){
 const {r,line,oval,glow}=b
 function box(x,y,w,h,color){
  r(x,y,w,h,ink);r(x+2,y+2,w-4,h-4,color);r(x+2,y+2,w-4,2,gold)
 }
 box(110,136,68,10,cedar)
 box(164,132,24,27,cedar)
 const phase=motion==='crank'?Math.min(1,elapsed/.5)*2*Math.PI:0
 oval(176,139,14,14,ink);oval(176,139,12,12,brass);oval(176,139,9,9,ink)
 for(let i=0;i<6;i++){
  const a=phase+i*Math.PI/3
  line(175,138,175+10*Math.cos(a),138+10*Math.sin(a),2,copper)
 }
 oval(176,139,5,5,brass);oval(176,139,3,3,ivory)
 const x=176+Math.cos(phase)*11,y=139+Math.sin(phase)*11
 oval(x,y,6,6,ink);oval(x,y,4,4,'#e84435');r(x-2,y-2,3,2,ivory)
 for(const s of [-1,0,1]){
  line(329,136,329+s*15,155,5,ink);line(330,136,330+s*15,155,2,brass)
 }
 box(314,111,35,27,cedar)
 for(let i=0;i<4;i++)r(317-i,114+i*3,29+2*i,2,navy)
 box(309,120,43,23,cedar)
 r(314,124,27,15,ink)
 const shot=motion==='shutter'?elapsed:Infinity
 if(shot>.12)thumbnail(c,beam,316,125)
 const push=elapsed<.14?(motion==='shutter'?4:motion==='latch'?1:0):0
 oval(344,113+push,7,7,ink);oval(344,113+push,5,5,'#ea3936');r(341,110+push,3,2,ivory)
 if(motion==='latch'&&elapsed<.3)for(const d of [-1,1])r(342+d*10,112,4,2,ivory)
 plateHolder(c,353,125,plate)
 if(subject&&shot>.12)thumbnail(c,subject,358,129)
 if(shot<.12)glow(328,121,50,'#fffad4cc')
}

export function coast(c,t,camera,elapsed=Infinity,motion,offset=0){
 const {beam}=camera
 const b=tools(c),{r,oval,glow}=b
 c.save()
 for(const [y,color] of [[0,'#303567'],[26,'#675089'],[45,'#b55d85'],[65,'#ed836b'],[80,'#ffc177']])r(0,y,480,100-y,color)
 for(let i=0;i<70;i++)r(i*89%480,i*31%49,1,1,ivory)
 oval(412,30,17,17,ivory);glow(412,30,38,'#ffd68088')
 for(let i=0;i<18;i++)r(i*83%456,41+i*13%36,15+i*2,2,'#ffd7af99')
 clockTower(c,297,100)
 skyline(b,beam,t)
 for(let j=0;j<11;j++){
  const y=100+j*21
  r(0,y,480,21,['#276887','#205079','#194066','#132343'][Math.min(3,j)])
  for(let i=0;i<64;i++){
   const x=(i*79+j*37)%480+4*Math.sin(t*2+i)
   r(x,y+(i*i*11+i*5+j*5)%23*0.86,3+i%13,1,j===0&&Math.abs(x-aim[beam])<30?gold:'#73cceb75')
  }
 }
 for(let i=0;i<99;i++){
  const w=12+Math.floor(i/10)
  r(128-w,44+i,w*2,1,ink);r(130-w,44+i,w*2-4,1,i%40<20?ivory:'#df4035')
  r(130-w,44+i,7,1,'#41193755')
 }
 for(const y of [52,92]){r(124,y,8,10,ink);r(126,y+2,3,6,gold)}
 r(113,20,30,24,ink);r(116,23,24,17,ivory);r(108,40,40,5,ink)
 r(127,3,2,15,ink)
 for(let i=0;i<13;i++)r(125-i,8+i,6+i*2,1,ink)
 glow(130,30,32,'#ffed82ee')
 pier(b)
 r(0,132,112,28,ink)
 for(let i=0;i<112;i+=14)r(i,132,9,27,cedar)
 for(const y of [131,150]){r(0,y,113,6,steel);r(0,y,113,1,silver)}
 locomotive(c,t,offset-225)
 equipment(c,b,beam,camera,elapsed,motion)
 c.restore()
}
