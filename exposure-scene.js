import {drawPhoto} from './wedding-photo.js'
import {darkroom} from './darkroom-art.js'
import {person} from './town-people.js'
import {negative} from './negative-art.js'
import {paint} from './room-art.js'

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

export function drawExposure(c,film,t,reduce){
 const {shot,duration}=film.beat
 const time=film.time,p=time/duration
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 c.save()
 if(shot==='portrait'){
  c.translate(240,160);c.scale(3.55,3.55);c.translate(film.subject==='miller'?-176:-304,-92)
  darkroom(c,t,false)
 }else if(shot==='prints'){
  const left=film.subject==='mate'
  const f=reduce ? .5 : Math.min(1,Math.max(0,(p-.42)*2.5))
  c.translate(240,160);c.scale(2.15,2.15);c.translate(-Math.round(240+(left?-1:1)*64*Math.cos(f*Math.PI)*(left?1:1-f)),-92)
  darkroom(c,t)
 }else if(shot==='knock'){
  const since=Math.min(...[.38,.83,1.66].map(v=>Math.abs(time-v)))
  const pulse=reduce?0:Math.max(0,1-since/.15)
  box(0,0,480,320,'#230f1b')
  c.translate(240,160+Math.round(5*pulse));c.scale(2.7,2.7);c.translate(-154,-64)
  box(102,6,104,121,'#ffe9c2')
  c.beginPath();c.rect(106,10,96,109);c.clip()
  c.save();c.scale(.5,.5);drawPhoto(c,1,false,true);c.restore()
  const lift=reduce?0:Math.round(25*Math.max(0,1-time*4))
  for(const s of [-1,1]){
   const x=154+s*33,y=76+lift+Math.round(3*Math.sin(time*5+s))
   palm(c,x,y,s)
   if(pulse)for(let i=-1;i<2;i++)box(x+i*7,y-22-Math.round(3*pulse),2,4,'#fffceb')
  }
  box(106,10,96,109,'#20557c3b')
  for(let i=0;i<32;i++)box(106,10+i*4,96,1,'#11153522')
  box(106,10,96,2,'#ffffffaa')
 }else if(shot==='wind'){
  darkroom(c,t)
  box(0,0,480,320,'#150c1dc9')
  c.translate(173,66);c.scale(4.2,4.2);paint(c,'hero',t,p<.52?'up':p<.72?'right':'down',false)
 }else if(shot==='camera'){
  darkroom(c,t);box(0,0,480,320,'#180b1eda')
  c.translate(240,178);const scale=reduce?10:9+p*2;c.scale(scale,scale);c.translate(-16,-17)
  person(c,'photographer',t,true)
 }else if(shot==='caught'){
  darkroom(c,t)
  const y=reduce?65:65+Math.round(3*Math.sin(p*15)*(1-p))
  box(211,y+4,62,74,'#180f22aa')
  box(209,y,62,72,'#fff2cd');box(212,y+3,56,60,'#7695a6')
  c.save();c.translate(212,y+6);c.scale(1.75,1.75)
  paint(c,'hero',t,'down',false);c.restore()
  box(237,51,6,22,'#95442e');box(238,51,2,20,'#ffc471')
  if(!reduce){c.globalAlpha=Math.max(0,1-p*3.5);box(0,0,480,320,'#fffce4')}
 }else{
  negative(c,t)
  for(const [kind,x] of [['groom',176],['mate',304]]){
   c.save();c.translate(x-20,119);c.scale(1.25,1.25);person(c,kind,t);c.restore()
  }
  c.translate(221,217);c.scale(1.1875,1.1875);paint(c,'hero',t,'up',false)
  c.setTransform(1,0,0,1,0,0)
  if(!reduce){
   c.globalAlpha=Math.max(0,1-p*1.45)
   box(0,0,480,320,'#100e20')
  }
 }
 c.restore()
}
