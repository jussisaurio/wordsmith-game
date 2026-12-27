import {center} from './town-geometry.js'
import {draw} from './town-view.js'
import {darkroom,sitting} from './darkroom-art.js'
import {paint} from './room-art.js'
import {ease,tunnel} from './film-tunnel.js'
import {expressPoster} from './landmark-art.js'

export function drawExposure(c,film,t,reduce,state){
 // Render the live platform in the portal and through the opening dialogue.
 const platform=(ctx,time)=>draw(ctx,state,time,{
  from:state.pos,last:-1,face:'up',hover:-1,reduceMotion:reduce
 })
 const {shot,duration}=film.beat
 const time=film.time,p=Math.min(1,time/duration)
 const [x,y]=center(film.origin)
 if(shot==='arrive')return platform(c,t)
 if(shot==='portrait'){
  if(film.subject==='advert'){
   c.save()
   c.fillStyle='#1c1427';c.fillRect(0,0,480,320)
   c.fillStyle='#422039'
   for(let x=0;x<480;x+=24)c.fillRect(x+4,0,16,320)
   c.fillStyle='#100b1f99';c.fillRect(140,32,210,270)
   c.translate(240,160);c.scale(5,5)
   expressPoster(c,0,0)
   c.restore();return
  }
  c.save();c.translate(240,160);c.scale(3.55,3.55);c.translate(['miller','mate'].includes(film.subject)?-176:-304,-92)
  darkroom(c,t,['mate','groom'].includes(film.subject));c.restore();return
 }
 const entering=shot==='tunnel'
 const travel=entering&&!reduce?ease(p/.37):0
 if(entering&&travel===1){
  tunnel(c,.18+.82*(p-.37)/.63,q=>platform(q,t));return
 }
 // Hold both people in view before the camera passes the observer.
 const inspect=reduce||shot!=='inspect'?1:ease(p)
 const close=reduce?(shot==='inspect'?0:1):entering?1:shot==='moving'?ease((p-.64)/.36):0
 const zoom=1+3.3*inspect+5.2*close+travel*2.5
 const cx=x+(240-x)*inspect,cy=y+(141-y)*inspect
 c.save()
 c.imageSmoothingEnabled=false
 c.translate(240,160);c.scale(zoom,zoom);c.translate(-240,-160+39*inspect+18*close)
 darkroom(c,reduce?.4:t,true)
 c.drawImage(sitting(reduce?.4:t),216,87,48,32)
 c.save()
 c.translate(cx-19,cy-23);c.scale(1.1875,1.1875)
 paint(c,'swordsmith',reduce?0:t,'up',inspect<1&&y!==141)
 c.restore()
 if(entering&&reduce){
  c.restore()
  c.save();c.globalAlpha=ease(p*1.8);platform(c,0);c.restore();return
 }
 if(entering){
  c.beginPath();c.rect(216,87,48,32);c.clip()
  c.globalAlpha=ease(travel*1.45)
  c.translate(240,103);c.scale(1/zoom,1/zoom);c.translate(-240,-160)
  tunnel(c,.18*travel,q=>platform(q,t))
 }
 c.restore()
}
