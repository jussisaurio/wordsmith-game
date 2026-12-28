import {pixelGrid} from './pixel-grid.js'

// Static room art is painted once per discrete variant. Animated details,
// actors and objects are drawn separately on the current frame.
export function scenery(paint){
 const variants=new Map()
 return key=>{
  if(!variants.has(key)){
   const canvas=new OffscreenCanvas(480,320)
   paint(pixelGrid(canvas),key)
   variants.set(key,canvas)
  }
  return variants.get(key)
 }
}
