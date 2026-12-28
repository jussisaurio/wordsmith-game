import {pixelGrid} from './pixel-grid.js'
import {print} from './print-art.js'

export const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const tau=Math.PI*2
let strip
function stock(){
 if(strip)return strip
 strip=new OffscreenCanvas(84,304)
 const q=pixelGrid(strip)
 q.fillStyle='#151129';q.fillRect(0,0,84,304)
 for(let i=0;i<4;i++){
  const y=i*76
  print(q,['groom','mate','hero','pip'][i],12,y+7,2)
  q.fillStyle=['#7b66ff50','#39fdf554','#fb587655','#ecadff66'][i]
  q.fillRect(12,y+7,60,62)
  for(let j=0;j<8;j++){
   q.fillStyle='#d6e6ff'
   for(const x of [3,75])q.fillRect(x,y+3+j*9,6,6)
  }
 }
 return strip
}

// Each strip vanishes at the same point as the station platform. Moving the
// film past the lens changes its apparent size as well as its speed.
export function tunnel(c,p,station){
 const enter=ease(p*4),leave=1-ease((p-.64)/.36)
 const strength=enter*leave
 c.save()
 c.translate(240,160)
 const bg=c.createRadialGradient(0,0,0,0,0,265)
 bg.addColorStop(0,'#e1ffff');bg.addColorStop(.18,'#74dfed');bg.addColorStop(.42,'#54328a');bg.addColorStop(1,'#0a0a23')
 c.fillStyle=bg;c.fillRect(-240,-160,480,320)
 c.save()
 c.rotate(.36*Math.sin(p*tau)*strength)
 const film=stock()
 for(let k=0;k<6;k++){
  c.save()
  c.rotate(k*tau/6+.35)
  // Draw foreshortened slices of real frames, far to near.
  for(let y=8;y<305;){
   const h=Math.max(1,Math.floor(y/48))
   const v=((p*1190-12500/y+k*76)%304+304)%304
   const w=y*.65
   const bend=.17*y*Math.sin(y*.013-p*4)
   c.globalAlpha=Math.min(.91,y/110)*strength
   c.drawImage(film,0,v,84,Math.min(304-v,Math.max(1,h*12500/y/y)),bend-w/2,y,w,h+1)
   y+=h
  }
  c.restore()
 }
 c.globalCompositeOperation='lighter'
 for(let i=0;i<148;i++){
  const a=i*2.39996,depth=(i*.618+p*(1+i%4*.28))%1
  const r=depth*depth*330
  c.globalAlpha=(.28+.5*depth)*strength
  c.fillStyle=['#ffe2c8','#58d6f7','#ca68fb'][i%3]
  c.save();c.rotate(a)
  c.fillRect(r,0,1+r*(.03+(i%7)*.043),i%4?1:2)
  c.restore()
 }
 c.restore()
 const size=.025+.975*ease((p-.48)/.52)**2
 c.scale(size,size)
 const edge=10*(1-ease((p-.86)/.14))
 c.fillStyle='#fff5cf';c.fillRect(-240-edge,-160-edge,480+edge*2,320+edge*2)
 c.translate(-240,-160)
 station(c)
 c.restore()
}
