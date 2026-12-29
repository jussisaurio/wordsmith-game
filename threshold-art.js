import {center} from './town-geometry.js'

// Inlaid treads, always pointing through the opening. The dark keyline keeps
// them readable across water, floorboards, snow and monochrome scenes.
const turns={N:0,E:1,S:2,W:3}
export function threshold(c,n,d='N'){
 const [x,y]=center(n)
 c.save()
 c.translate(x,y)
 if(turns[d])c.rotate(turns[d]*Math.PI/2)
 for(const y of [-7,0]){
  for(const [color,pad,h] of [['#241927',2,7],['#bc7539',0,4],['#fff8cd',0,3]]){
   c.fillStyle=color
   for(let i=-4;i<=4;i++)c.fillRect(2*i-1-pad,y+Math.abs(i)-pad,2+pad*2,h)
  }
 }
 c.restore()
}
