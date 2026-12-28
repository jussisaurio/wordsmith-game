import {tools} from './works-art.js'
import {paint} from './room-art.js'
import {venicePerson} from './venice-people.js'

const ink='#201934',deep='#14304b',blue='#244867',jade='#287e84',mint='#84e1cb',
 red='#e34441',bronze='#a65539',amber='#ed9846',gold='#ffd979',ivory='#fff4bf'

function pull({r,oval},x,y){
 r(x-2,y,5,11,ink);r(x-1,y,3,10,red)
 oval(x,y,7,7,ink);oval(x,y,6,6,gold);oval(x,y,4,4,ink);oval(x,y,3,3,blue)
 r(x-4,y-5,4,2,ivory)
}

export function lowerLanding(c,t,state){
 if(!state.clearBell)return
 const p=tools(c),{r,oval}=p
 r(224,288,32,32,ink);r(226,289,28,31,deep)
 for(let i=0;i<5;i++){
  const y=289+i*6
  r(226,y,28,4,i<2?bronze:blue);r(226,y,28,2,i<2?gold:jade)
  r(226+(i*7+Math.sin(t*3+i)*3+3)%18,y+3,9,1,mint)
 }
 oval(208,284,12,4,ink);oval(208,283,10,3,amber)
 r(205,259,7,24,ink);r(207,259,3,24,bronze)
 for(const [width,col] of [[3,ink],[1,red]]){
  for(let i=0;i<49;i++){
   const x=208+Math.round(29*(i/49)**2)
   r(x-(width>>1),258+i,width,2,col)
  }
 }
 pull(p,208,270+Math.round(Math.sin(t*2)))
}

function ease(t){
 const u=Math.max(0,Math.min(1,t))
 return u*u*(3-2*u)
}

function capsule(p,t,y){
 const {r,oval,glow}=p
 for(let j=0;j<y-16;j++){
  const x=58+Math.sin(t+j*.11)*4
  r(x,j,5,1,ink);r(x+1,j,2,1,mint)
  r(74,j,4,1,ink);r(75,j,2,1,gold)
 }
 oval(76,y-23,8,9,ink);oval(76,y-23,6,7,amber);oval(76,y-23,4,5,deep)
 for(let j=-22;j<=22;j++){
  const w=Math.round(j<0?22*Math.sqrt(1-(j/23)**2):22+j*j/50)
  r(76-w,y+j,2*w,1,ink)
  r(78-w,y+j,2*w-4,1,bronze);r(79-w,y+j,w+7,1,amber)
  r(81-w,y+j,3,1,gold)
 }
 for(const j of [16,21]){
  r(44,y+j,64,5,ink);r(46,y+j+1,60,2,gold)
 }
 for(const x of [57,95]){
  oval(x,y,6,7,ink);oval(x,y,5,6,gold);oval(x,y,4,5,blue);oval(x-1,y-2,1,2,mint)
 }
 glow(76,y,56,'#ffa32a66')
 for(const [a,color] of [[15,ink],[13,gold],[11,ink],[10,blue]])oval(76,y,a,a,color)
 for(let i=0;i<8;i++)oval(76+13*Math.cos(i*.785),y+13*Math.sin(i*.785),1,1,bronze)
}

// Track the passenger down the broken spiral. At the bottom the camera
// holds on both sides of the submerged arch while the empty bell travels.
export function dive(c,t,up,state={}){
 const p=tools(c),{r,oval,line,glow}=p
 const phase=up?6-t:t,depth=ease(phase/2.8),offset=Math.round(238*depth)
 const floor=238-offset,swim=ease((phase-3.1)/1.85),bob=Math.round(Math.sin(t*4)*2)
 const gear=state.gear?.word??state.gear
 r(0,0,240,160,deep)
 for(let i=0;i<30;i++){
  const y=i*16-offset
  if(y<-16||y>160)continue
  const w=Math.round(16*Math.cos(i*.42))
  for(let x=-32+i%2*20;x<240;x+=40){
   r(x,y,39,15,x<24||x>99?ink:blue)
   r(x+1,y+1,37,2,'#519fa533')
  }
  r(0,y,26+w,10,ink);r(0,y,27+w,4,jade);r(0,y,25+w,1,mint)
  r(126-w,y+8,120,7,ink);r(126-w,y+8,120,2,jade)
 }
 glow(70,0,170,'#4ef5dd55')
 c.save();c.translate(0,floor)
 // The Hall has its own waterline above the submerged passage.
 r(119,0,121,99,ink)
 r(150,0,90,160,blue);r(150,0,90,63,'#65344c')
 for(const x of [154,222]){
  r(x,0,13,63,bronze);r(x+2,0,5,63,amber);r(x+2,0,2,63,gold)
  r(x-3,52,19,10,ink);r(x-2,53,17,3,gold)
 }
 for(let y=0;y<99;y+=11){
  r(121,y,27,10,blue);r(122,y,25,1,jade)
 }
 for(let i=0;i<8;i++){
  r(118+i*2,98-i,34-4*i,2,jade)
  r(150+i*12,63+Math.sin(t*3+i)*2,10,1,mint)
 }
 glow(192,17,62,'#ffc25188')
 oval(191,14,7,9,bronze);oval(191,14,5,7,gold);oval(191,14,2,5,ivory)
 r(0,153,240,7,ink)
 for(let i=0;i<23;i++)oval(i*11,156,10,4+i%4,deep)
 const tug=gear?0:6*Math.sin(Math.PI*ease((phase-4.9)*2))
 line(218,0,218,42+tug,3,ink);line(219,0,219,42+tug,1,red)
 pull(p,219,42+tug)
 c.save();c.translate(186,34+bob);venicePerson(c,'porter',t);c.restore()
 r(184,62,46,6,'#287e84bb')
 c.restore()
 const y=68+bob-Math.round(130*ease((phase-4.8)/1.2))
 if(!gear)capsule(p,t,y)
 const x=Math.round(76+102*swim)
 const duck=ease((phase-2.85)/.62),surface=ease((phase-4.35)/.8)
 const h=Math.round(68+bob+54*duck-73*surface)
 c.save()
 if(!gear){
  c.beginPath();c.arc(76,y,11,0,Math.PI*2);c.rect(0,y+26,240,160);c.clip()
 }
 c.translate(x-16,h-16)
 paint(c,'hero',t,up?'left':'right',true)
 c.restore()
 if(gear?.includes('BOTTLE')&&surface<1){
  for(let j=-20;j<=15;j++){
   const w=Math.round(Math.sqrt(21*21-j*j))
   r(x-w,h+j,2*w,1,'#84e1cb44')
   r(x-w,h+j,2,1,ivory);r(x+w,h+j,2,1,mint)
  }
  r(x-17,h+15,34,2,ivory)
 }else if(gear&&surface<1){
  const u=x+(up?9:-15)
  r(u,h-7,8,19,ink);r(u+1,h-6,6,16,gold);r(u+2,h-5,2,14,ivory)
 }
 for(let i=0;i<18;i++){
  const a=(i*17+t*37)%95
  const bx=(i%2?x:45)+4*Math.cos(a*.18+i),by=(i%2?h:y)-a
  if(by<0||bx>150&&by<65)continue
  oval(bx,by,2,2,'#84e1cb55');r(bx-1,by-1,1,1,ivory)
 }
}
