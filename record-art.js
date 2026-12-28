import {flipTime,flightTime} from './gramophone.js'
import {gramophone,horn} from './gramophone-art.js'
import {anchor} from './town-geometry.js'
import {sites} from './town-map.js'
import {drawItem} from './item-art.js'

export function turntable(c,room,t,playing){
 const pos=id=>anchor(room,sites[room][id])
 const [x,y]=pos('gramophone')
 const [hand]=pos('mike')
 const turn=playing?Math.round(3*Math.sin(t*18)):0
 c.fillStyle='#201b31'
 c.fillRect(x+12,y+3,hand-x-26,5)
 c.fillStyle='#ed9b47'
 c.fillRect(x+12,y+4,hand-x-26,2)
 c.fillRect(hand-16,y+5+Math.min(0,turn),2,2+Math.abs(turn))
 c.fillRect(hand-16,y+5+turn,5,2)
 gramophone(c,x,y,t,playing)
}

export function recordArt(c,disc,t,reduce,playerX,playerY,s){
 const {room}=s
 if(!disc?.pair.length)return
 const [x,y]=anchor(room,sites[room].gramophone)
 recordFlight(c,disc,reduce,playerX,playerY,x,y,word=>drawItem(c,s,word,t))
}

export function recordFlight(c,disc,reduce,playerX,playerY,x,y,paint){
 if(!disc?.pair.length)return
 const outgoing=disc.side===1
 const u=outgoing?(disc.time-flipTime)/flightTime:disc.time/flipTime
 const hand=outgoing?u:1-u
 const arc=4*u*(1-u)
 const lipX=x+horn.x,lipY=y+horn.y
 const dx=(playerX-lipX)*hand-arc*(outgoing?21:8)
 const dy=(playerY-8-lipY)*hand-arc*(outgoing?52:34)
 c.save()
 c.translate(reduce?lipX:Math.round(lipX+dx),reduce?lipY-32:Math.round(lipY+dy))
 c.globalAlpha*=Math.min(1,hand*10,(1-hand)*8)
 if(!reduce){
  c.rotate((outgoing?1:-1)*.52*arc)
  const size=.85*Math.min(1,.12+hand*3)
  c.scale(size,size)
 }
 c.translate(-16,-16)
 paint(disc.pair[disc.side])
 c.restore()
}
