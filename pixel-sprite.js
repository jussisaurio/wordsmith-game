// Canvas smooths fractional fillRect edges even with image smoothing off.
// Composite the local pixel grid first, then sample the complete sprite.
// The gutter leaves space for shadows, hats and animated effects.
export function pixelSprite(paint,width=64,height=64,gutter=16){
 let layer
 return function(c,...args){
  const m=c.getTransform?.()
  if(!m||[m.a,m.b,m.c,m.d,m.e,m.f].every(Number.isInteger))return paint(c,...args)
  layer??=new OffscreenCanvas(width,height).getContext('2d')
  layer.clearRect(0,0,width,height)
  layer.save()
  layer.translate(gutter,gutter)
  layer.imageSmoothingEnabled=false
  const result=paint(layer,...args)
  layer.restore()
  c.save()
  c.imageSmoothingEnabled=false
  c.drawImage(layer.canvas,-gutter,-gutter)
  c.restore()
  return result
 }
}
