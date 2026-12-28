import {pixelGrid} from './pixel-grid.js'
// Canvas smooths fractional fillRect edges even with image smoothing off.
// Composite the local pixel grid first, then sample the complete sprite.
// The gutter leaves space for shadows, hats and animated effects.
export function pixelSprite(paint,width=64,height=64,gutter=16){
 let layer
 return function(c,...args){
  const m=c.getTransform?.()
  if(!m)return paint(c,...args)
  // Snap the origin in canvas coordinates, even in a flipped or zoomed view.
  const x=Math.round(m.e),y=Math.round(m.f)
  if([m.a,m.b,m.c,m.d].every(Number.isInteger)){
   if(m.e===x&&m.f===y)return paint(c,...args)
   c.save()
   c.setTransform(m.a,m.b,m.c,m.d,x,y)
   const result=paint(c,...args)
   c.restore()
   return result
  }
  layer??=pixelGrid(new OffscreenCanvas(width,height))
  layer.clearRect(0,0,width,height)
  layer.save()
  layer.translate(gutter,gutter)
  layer.imageSmoothingEnabled=false
  const result=paint(layer,...args)
  layer.restore()
  c.save()
  c.setTransform(m.a,m.b,m.c,m.d,x,y)
  c.imageSmoothingEnabled=false
  c.drawImage(layer.canvas,-gutter,-gutter)
  c.restore()
  return result
 }
}
