import {pixelGrid} from './pixel-grid.js'
import {person} from './town-people.js'
import {paint} from './room-art.js'

// One small emulsion buffer shared by the clothesline, the close-up and the film.
// Quantize the whole picture together, including the subject and the backdrop.
let plate
export function print(c,kind,x,y,t){
 if(!plate)plate=pixelGrid(new OffscreenCanvas(60,62),{willReadFrequently:true})
 const q=plate
 q.imageSmoothingEnabled=false
 q.fillStyle='#7792ae';q.fillRect(0,0,60,62)
 for(let i=0;i<30;i++){
  q.fillStyle='rgb('+[160+i*3,181+i*2,192+i*2]+')'
  q.fillRect(i,Math.floor(i*.75),60-2*i,62-i*1.5)
 }
 q.save()
 const scale=kind==='mate'?2.15:2.55
 q.translate(Math.round(30-scale*16),kind==='mate'?4:0)
 q.scale(scale,scale)
 if(kind==='hero')paint(q,'hero',t,'down',false)
 else person(q,kind,t)
 q.restore()
 develop(q)
 c.save();c.translate(x,y)
 c.drawImage(q.canvas,0,0)
 c.fillStyle='#ffedca24'
 for(let i=0;i<62;i++)c.fillRect(31-Math.floor(i*.6),i,8,1)
 c.fillStyle='#2c142b77';c.fillRect(0,0,60,2);c.fillRect(0,0,1,62)
 c.fillStyle='#ffe0b5aa';c.fillRect(0,61,60,1)
 c.restore()
}

export function develop(q){
 const {width,height}=q.canvas
 const frame=q.getImageData(0,0,width,height),d=frame.data
 for(let i=0;i<d.length;i+=4){
  const u=(i/4)%width,v=Math.floor(i/4/width)
  const grain=((u*17+v*13+u*v*7)%29)-14
  const shade=Math.max(0,Math.abs(u-width/2)+Math.abs(v-(height/2-2))-width/2+3)
  const level=Math.min(210,Math.max(0,Math.round((d[i]*.32+d[i+1]*.53+d[i+2]*.15+grain*.48-shade*1.6)/21)*21))
  d[i]=33+level;d[i+1]=24+level*.91;d[i+2]=36+level*.69;d[i+3]=255
 }
 q.putImageData(frame,0,0)
}
