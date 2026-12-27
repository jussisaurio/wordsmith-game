import {monochrome} from './monochrome.js'
import {coast,coastalPrint} from './coast-art.js'
import {steamer} from './steamer-art.js'
import {rocks} from './rocks-art.js'
import {Sequence} from './wedding.js'
import {cinema,trainFrame,seaside,leaveStation,enterStation} from './cinema-art.js'
import {person} from './town-people.js'
import {paint} from './room-art.js'

export class Departure extends Sequence {
 constructor({route='ship',pier,firstLook,screen={reel:'ship',subject:'ship'}}={}){
  if(route==='home'){
   super([{shot:'tunnel',duration:2.1,...screen,reverse:true},{shot:'return',duration:2.1}])
   return
  }
  const launch={shot:'leave',duration:3.3,id:'mate',line:'All aboard!'}
  const loop=route==='loop'||route==='repeat'
  const tunnel={shot:'tunnel',duration:2.7,...screen}
  const ride=loop?[
   {shot:'night',duration:1.6},
   tunnel,
   {shot:'return',duration:2.1},
   {shot:'back',duration:4,id:'mate',line:screen.subject&&route==='loop'
    ?'That was our lighthouse! Where’d the red stripes go?'
    :'Silver Junction? I just waved goodbye to that lamp.'}
  ]:route==='ship'?[
   tunnel,
   {shot:'sea',duration:3.4,subject:route,id:'mate',line:'Ahoy! Any chance of a lift home?'},
   {shot:'deck',duration:2.1},
   {shot:'crossing',duration:3.5},
   {shot:'tower',duration:4,id:'mate',line:'That tower came down before I was born.'},
   {shot:'end',duration:Infinity,card:'End of the current playtest'}
  ]:[
   tunnel,
   {shot:'sea',duration:2.6,subject:tunnel.subject},
   {shot:route==='rocks'?'rocks':'pier',duration:2.1,pier,...firstLook}
  ]
  super([launch,...ride])
 }
 skip(){
  const card=this.beats.findIndex(beat=>beat.card)
  if(card<=this.index)return super.skip()
  this.index=card
  this.time=0
 }
}
let reel
export function drawDeparture(c,film,t,reduce){
 const {shot,duration}=film.beat,u=shot==='end'?1:Math.min(1,film.time/duration)
 c.save()
 c.imageSmoothingEnabled=false
 const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)}
 if(shot==='leave'||shot==='return'||shot==='back'){
  const offset=shot==='leave'?leaveStation(u):shot==='return'?enterStation(u):0
  const x=reduce?0:offset
  trainFrame(c,t,x)
  monochrome(c)
  c.translate(36+x,65)
  paint(c,'hero',t,'right')
 }else if(shot==='pier'){
  coast(c,t,film.beat.pier,Infinity,null,reduce?0:enterStation(u)*.4)
 }else if(shot==='night'||shot==='tunnel'||shot==='sea'){
  r(0,0,480,320,'#160f24')
  for(let i=0;i<3;i++){
   const x=18+158*i
   r(x,16,128,172,'#864131');r(x+5,21,118,162,'#213d65')
   if(shot==='tunnel'){
    r(x+5,21,118,162,'#090d21')
   }else if(shot==='night'){
    for(let j=0;j<35;j++)r(x+7+(j*33+i*9)%114,30+j*19%109,2,2,'#b4e9ff')
    for(let j=0;j<116;j++){
     const a=j+x+(reduce?0:t*100)
     const h=Math.round(36+18*Math.sin(a/33)+12*Math.sin(a/18))
     r(x+6+j,183-h,1,h,'#101831')
    }
   }
  }
  if(shot==='sea')monochrome(c)
  if(shot==='sea'||shot==='tunnel'){
   c.save();c.beginPath()
   for(const x of [23,181,339])c.rect(x,21,118,162)
   c.clip()
   if(shot==='tunnel'){
    c.translate(240,36);c.scale(film.beat.reverse?-.66:.66,.65);c.translate(-240,0)
    c.beginPath();c.rect(0,0,480,150);c.clip()
    cinema(c,reduce?0:t,film.beat)
   }else{
    reel??=new OffscreenCanvas(240,127)
    if(film.beat.subject&&film.beat.subject!=='lighthouse')coastalPrint(reel.getContext('2d'),film.beat.subject,0,0,240,127)
    else seaside(reel.getContext('2d'),reduce?0:t)
    c.drawImage(reel,23,21,434,162)
   }
   c.restore()
  }
  for(const x of [18,176,334]){
   r(x,128,128,7,'#4e4e4e');r(x+7,27,114,2,'#c5c5c5')
  }
  r(0,182,480,118,'#2f2f2f')
  for(let x=0;x<480;x+=26)r(x,182,2,113,'#252525')
  r(0,265,480,55,'#181818')
  if(shot==='tunnel'){
   const light=c.createRadialGradient(240,78,40,240,78,240)
   light.addColorStop(0,'#defaff88');light.addColorStop(1,'#73dfff00')
   r(0,0,480,320,light)
  }
  // The train stays in the station photograph. Only the image in the windows
  // and the three passengers can carry colour through the tunnel.
  if(shot==='tunnel'&&film.beat.reel!=='station'){
   monochrome(c,{x:181,y:46,w:118,h:82})
  }else if(shot!=='sea')monochrome(c)
  for(const [i,id] of ['mate','hero','groom'].entries()){
   c.save();c.translate(32+158*i,132+(reduce?0:Math.round(Math.sin(14*t)*2)));c.scale(3.2,3.2)
   if(id==='hero')paint(c,id,t,'right')
   else person(c,id,t,id===film.beat.id)
   c.restore()
  }
 }else if(shot==='rocks')rocks(c,reduce?0:t,reduce?0:enterStation(u)*.4)
 else steamer(c,reduce?0:t,shot==='deck'?0:shot==='crossing'&&!reduce?u:1,!!film.beat.line)
 c.restore()
}
