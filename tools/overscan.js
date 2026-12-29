import {createCanvas} from '@napi-rs/canvas'
import {pixelGrid} from '../pixel-grid.js'

// Paint past all four edges, then count the surviving pixels that an
// ordinary destination would silently cut off. Transparent overdraw is fine.
export function overscan(width,height,pad=16){
 const context=pixelGrid(createCanvas(width+2*pad,height+2*pad),{willReadFrequently:true})
 context.translate(pad,pad)
 return paint=>{
  context.clearRect(-pad,-pad,width+2*pad,height+2*pad)
  context.save()
  paint(context)
  context.restore()
  const frame=context.getImageData(0,0,width+2*pad,height+2*pad)
  const sides=new Set()
  let lost=0,visible=0
  for(let i=3;i<frame.data.length;i+=4){
   if(!frame.data[i])continue
   const x=(i>>2)%frame.width-pad,y=Math.floor((i>>2)/frame.width)-pad
   if(x>=0&&x<width&&y>=0&&y<height){visible++;continue}
   lost++
   if(x<0)sides.add('left')
   if(x>=width)sides.add('right')
   if(y<0)sides.add('top')
   if(y>=height)sides.add('bottom')
  }
  return {sides:[...sides],lost,visible}
 }
}
