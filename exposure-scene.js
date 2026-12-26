import {drawPhoto} from './wedding-photo.js'
import {darkroom} from './darkroom-art.js'
import {person} from './town-people.js'
import {fixtures} from './station-art.js'
import {negative} from './negative-art.js'
import {paint} from './room-art.js'
import {print} from './print-art.js'
import {center} from './town-geometry.js'
import {ease,tunnel} from './film-tunnel.js'

// A pair of hands at the surface of the glass, in portrait coordinates.
function palm(c,x,y,side){
 c.save();c.translate(x,y);c.scale(side,1)
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const skin='#d28251',shadow='#9e503d',edge='#422339'
 box(-6,4,12,24,edge);box(-5,5,10,22,'#fffae7')
 for(const [a,b] of [[-8,-10],[-4,-14],[0,-16],[4,-13],[9,-4]]){
  box(a-1,b-1,5,5-b,edge);box(a,b,3,4-b,skin);box(a,b,2,2,'#fcc287')
 }
 box(-9,0,20,9,edge);box(-7,7,15,4,edge);box(-8,-1,18,8,skin);box(-6,6,13,4,shadow)
 box(5,1,7,3,shadow);box(2,3,4,2,shadow)
 c.restore()
}


function face(q,t,time,reduce){
 const since=Math.min(...[.38,.83,1.66].map(v=>Math.abs(time-v)))
 const pulse=reduce?0:Math.max(0,1-since/.15)
 q.translate(30,31+Math.round(2*pulse));q.scale(.6,.6);q.translate(-154,-64)
 q.save();q.scale(.5,.5);drawPhoto(q,1,false,true);q.restore()
 const lift=reduce?0:Math.round(25*Math.max(0,1-time*4))
 for(const s of [-1,1]){
  const x=154+s*33,y=76+lift+Math.round(3*Math.sin(t*5+s))
  palm(q,x,y,s)
  q.fillStyle='#fffbcc'
  if(pulse)for(let i=-1;i<2;i++)q.fillRect(x+i*7,y-22-Math.round(3*pulse),2,4)
 }
}

function player(c,x,y,t,facing,moving=false){
 c.save();c.translate(x-19,y-23);c.scale(1.1875,1.1875)
 paint(c,'hero',t,facing,moving);c.restore()
}

// The photographer is seen from behind. His hat, flash reflector and shutter
// are the same ones seen from the other side at the wedding.
function camera(c,x,y,p){
 c.save();c.translate(Math.round(x),Math.round(y))
 const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const ink='#170f22',rim='#ce6444'
 r(-13,10,26,4,'#200e1b99')
 for(const d of [-1,1]){
  r(6*d-2,2,5,11,ink)
  r(10*d-3,-8,6,14,ink);r(12*d,-7,2,10,rim)
 }
 r(-10,-8,20,16,ink);r(-8,-4,16,10,'#4e2630')
 r(-7,-3,14,2,'#733530')
 r(-12,-19,24,17,ink);r(-10,-16,20,12,'#603029')
 r(-11,-28,22,10,ink);r(-9,-27,18,6,'#ac4f2c')
 r(-9,-27,18,2,'#fa9b51');r(-15,-21,30,4,ink);r(-13,-21,26,1,'#ffb05f')
 r(11,-15,9,10,ink);r(13,-14,6,6,'#9b5335')
 r(15,-26,2,13,'#c7a77e')
 for(const [a,k] of [[7,ink],[6,'#af9491'],[4,'#534361'],[2,'#ffe9bd']]){
  r(16-a,-26-a+2,2*a,2*a-3,k);r(18-a,-26-a,2*a-4,2*a,k)
 }
 if(p>0){
  const light=c.createRadialGradient(16,-26,0,16,-26,12+45*p)
  light.addColorStop(0,'#ffffee');light.addColorStop(1,'#ff963000')
  c.globalAlpha=p;r(-45,-86,122,120,light)
  r(15,-26-16*p,2,32*p,'#fffde4');r(16-18*p,-27,36*p,2,'#fffde4')
 }
 c.restore()
}

function platform(c,t){
 negative(c,t)
 fixtures(c,t,true,false,false)
 for(const [kind,x] of [['groom',176],['mate',304]]){
  c.save();c.translate(x+(kind==='mate'?20:-20),kind==='mate'?116:119)
  c.scale(kind==='mate'?-1.25:1.25,1.25);person(c,kind,t);c.restore()
 }
 player(c,240,240,t,'up')
}

export function drawExposure(c,film,t,reduce){
 const {shot,duration}=film.beat
 const time=film.time,p=Math.min(1,time/duration)
 const [x,y]=center(film.origin)
 const fill=color=>{c.fillStyle=color;c.fillRect(0,0,480,320)}
 if(shot==='arrive')return platform(c,t)
 if(shot==='portrait'){
  c.save();c.translate(240,160);c.scale(3.55,3.55);c.translate(film.subject==='miller'?-176:-304,-92)
  darkroom(c,t,false);c.restore();return
 }
 const left=film.subject==='mate',start=left?176:304
 const pulling=shot==='tunnel',caught=shot==='caught'
 const travel=pulling&&!reduce?ease(p/.37):0
 if(pulling&&reduce){
  darkroom(c,t);c.save();c.globalAlpha=ease(p*1.8);platform(c,t);c.restore();return
 }
 if(pulling&&travel===1){
  tunnel(c,.18+.82*(p-.37)/.63,q=>platform(q,t));return
 }
 let zoom=1,cx=240,cy=160
 if(shot==='prints'||shot==='knock'||shot==='wind'){
  const push=shot==='prints'?ease(p*2.3):shot==='wind'?1-ease(p*1.6):1
  const pan=shot==='prints'?ease((p-.51)*2.1):1
  zoom=reduce?1:1+3.45*push
  cx+=reduce?0:(start+(304-start)*pan-240)*push
  cy-=reduce?0:71*push
 }else if(caught||pulling){
  const push=caught?ease((p-.22)/.78):1
  zoom=reduce?1:1+1.15*push+travel*7
  cy-=reduce?0:64*push
 }
 c.save()
 c.translate(240,160);c.scale(zoom,zoom);c.translate(-cx,-cy)
 const detail=shot==='knock'||shot==='wind'
 darkroom(c,t,true,detail?q=>face(q,t,shot==='wind'?4:time,reduce):null)
 const back=shot==='wind'?ease((p-.46)*2.5):shot==='camera'?1:0
 if(!caught&&!pulling)player(c,x,y+Math.round(27*back),t,back>.5?'down':'up',back>0&&back<1)
 if(['wind','camera','caught','tunnel'].includes(shot)){
  const step=shot==='wind'?ease((p-.16)/.84):1
  camera(c,240+(x-256)*step,342-100*step,shot==='camera'?ease((p-.38)*1.8):0)
 }
 if(caught||pulling){
  const dy=reduce||pulling?0:Math.round(4*Math.sin(p*15)*(1-p))
  c.fillStyle='#fff2cd';c.fillRect(207,64+dy,66,74)
  print(c,'hero',210,67+dy,t)
  c.fillStyle='#95442e';c.fillRect(237,51,6,22)
  c.fillStyle='#ffc471';c.fillRect(238,51,2,20)
  if(pulling){
   c.beginPath();c.rect(210,67+dy,60,62);c.clip()
   c.globalAlpha=ease(travel*1.45)
   c.translate(240,96);c.scale(1/zoom,1/zoom);c.translate(-240,-160)
   tunnel(c,.18*travel,q=>platform(q,t))
  }
 }
 c.restore()
 if(caught&&!reduce&&p<.48){
  c.save();c.globalCompositeOperation='difference';c.globalAlpha=1-ease((p-.15)/.33);fill('#ffedbf')
  c.globalCompositeOperation='source-over';c.globalAlpha=1-ease(p/.32);fill('#fffdee');c.restore()
 }
}
