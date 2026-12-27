// The backdrop is opaque. Desaturate it in the compositor before painting
// visitors, so the animation loop never has to read pixels back from the GPU.
export function monochrome(c,except){
 c.save()
 c.globalCompositeOperation='saturation'
 c.fillStyle='#000'
 c.beginPath()
 c.rect(0,0,c.canvas.width,c.canvas.height)
 if(except)c.rect(except.x,except.y,except.w,except.h)
 c.fill('evenodd')
 c.restore()
}
