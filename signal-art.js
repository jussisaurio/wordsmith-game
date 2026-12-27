// A cut metal face over a lantern. The stop cross glows against a shutter,
// while a clear route opens the shutter around a dark arrow.
export function signalLamp(c,x,y,clear){
 c.save()
 c.translate(x,y)
 function disc(radius,colour){
  c.fillStyle=colour
  for(let i=-radius;i<=radius;i++){
   const w=Math.round(Math.sqrt(radius*radius-i*i))
   c.fillRect(-w,i,2*w+1,1)
  }
 }
 const dark='#100f19',light='#fff9dc'
 if(clear){
  const halo=c.createRadialGradient(0,0,9,0,0,27)
  halo.addColorStop(0,'#fffada99');halo.addColorStop(1,'#fffada00')
  c.fillStyle=halo;c.fillRect(-27,-27,54,54)
 }
 disc(12,dark);disc(10,'#b1aa94');disc(9,dark)
 if(clear)disc(8,light)
 c.fillStyle=clear?dark:light
 if(clear){
  c.fillRect(-6,-1,12,3)
  for(let i=0;i<5;i++){
   c.fillRect(i,-5+i,3,3)
   c.fillRect(i,3-i,3,3)
  }
 }else{
  for(let i=-4;i<=4;i++){
   c.fillRect(i-1,i-1,3,3)
   c.fillRect(i-1,-i-1,3,3)
  }
 }
 c.restore()
}
