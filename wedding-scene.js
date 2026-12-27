import {water,ferry} from './mill-ground.js'
import {valley} from './valley-ground.js'
import {person} from './town-people.js'
import {paint} from './room-art.js'
import {drawWord} from './town-art.js'
import {confetti} from './town-fx.js'
import {officiant,photographer,bouquet} from './wedding-art.js'
import {drawPhoto} from './wedding-photo.js'

export function drawWedding(c,film,t,reduce){
 const {shot,id,duration}=film.beat
 const p=Math.min(1,film.time/duration)
 if(shot==='startled'){
  c.save()
  c.translate(240,160);c.scale(9,9);c.translate(-16,-16)
  c.save();c.translate(-263,-158);valley(c,'island',t,false);c.restore()
  // The photographer recoils from the viewfinder, eyes wide.
  if(!reduce)c.translate(0,-Math.round(3*Math.sin(Math.PI*Math.min(1,p*3))))
  photographer(c,1.3)
  const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
  for(const x of [11,17]){
   r(x,11,4,4,'#fff6ca');r(x+1,12,2,2,'#19172f')
  }
  r(14,16,4,3,'#19172f');r(15,18,2,1,'#df453e')
  c.restore();return
 }
 if(shot==='posing')return drawPhoto(c,1,false)
 if(shot==='photo'){
  drawPhoto(c,reduce?1:film.exposure)
  if(!reduce&&p<.1){c.fillStyle='rgba(255,251,227,'+(1-p*10)+')';c.fillRect(0,0,480,320)}
  return
 }
 if(shot==='close'||shot==='ears'){
  c.save()
  c.translate(240,160);c.scale(7,7);c.translate(-16,-16)
  if(shot==='close'){
   c.save();c.translate(-32,-187);ferry(c,t,0);c.restore()
  }else{
   c.save();c.translate(-288,-107);valley(c,'island',t,false);c.restore()
  }
  person(c,'mate',t,shot==='ears',shot==='close')
  c.restore();return
 }
 if(shot==='deck'){
  c.save()
  c.translate(240,160);c.scale(2,2);c.translate(-64,-156)
  c.save();c.translate(-64,0);water(c,t);c.restore()
  ferry(c,t,0)
  for(const [role,y] of [['skipper',108],['mate',204]]){
   c.save();c.translate(28,y-24);c.scale(1.25,1.25)
   person(c,role,t,role===id&&film.time<1.6,true)
   c.restore()
  }
  c.restore();return
 }
 if(shot==='chapter'){
  c.fillStyle='#101724';c.fillRect(0,0,480,320)
  c.save();c.textAlign='center'
  c.globalAlpha=reduce?1:Math.min(1,p*4)
  c.fillStyle='#f8c37d';c.font='bold 12px monospace';c.fillText('C H A P T E R   I I',240,135)
  c.fillStyle='#fff0c8';c.font='bold 31px Georgia, serif';c.fillText('At a Loss for Words',240,178)
  for(const x of [154,326])c.fillRect(x-13,130,26,1)
  c.restore();return
 }
 const changed=shot==='changed',group=shot==='group'
 const wide=shot==='ready'||shot==='cheer'||group
 const zoom=changed?3:wide?1.55:2
 c.save()
 c.translate(240,160);c.scale(zoom,zoom);c.translate(-240,wide?-116:changed?-125:-105)
 valley(c,'island',t,false)
 const squeeze=shot==='group'&&!reduce?Math.min(1,p*1.4):1
 function actor(kind,x,y){
  const talking=kind===id&&film.time<1.6
  const hop=reduce?0:shot==='cheer'?Math.max(0,Math.sin(t*9+x))*4:0
  c.save();c.translate(Math.round(x)-16,Math.round(y-hop)-16)
  c.fillStyle='#3c2b323f';c.fillRect(3,27,26,5)
  if(kind==='hero')paint(c,changed?'swordsmith':'hero',t,'up',false)
  else if(kind==='officiant')officiant(c,t,talking)
  else if(kind==='photographer')photographer(c,t,talking)
  else {
   person(c,kind,t,talking,changed)
   if(kind==='pip')bouquet(c,16,24)
  }
  c.restore()
 }
 actor('officiant',240,86)
 if(!changed){
  for(const [kind,x,y] of [['keeper',137,114],['baker',168,124],['miller',342,126],['gardener',322,160],['skipper',368,158],['crowd',149,168]])actor(kind,x,y)
  actor('mate',group?320-31*squeeze:304,group?127:124)
 }
 actor('pip',222+(group?5*squeeze:0),123);actor('groom',258-(group?5*squeeze:0),123)
 actor('hero',group?152:194,group?159:158)
 if(group)actor('photographer',279,174)
 c.fillStyle='#8c4939';c.fillRect(214,211,52,10)
 c.fillStyle='#fff5cf';c.fillRect(211,204,58,9)
 c.save();c.translate(216,164);c.scale(1.5,1.5);drawWord(c,film.cake,t);c.restore()
 c.restore()
 if(shot==='cheer'&&!reduce)confetti(c,t)
}
