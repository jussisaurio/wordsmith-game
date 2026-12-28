// A fixed four-pixel screen pattern softens the boundary between light
// levels. Cache the colour and radius only, so flickering lamps reuse art.
const lights=new Map()
function makeLight(radius,rgb,Canvas){
 const size=radius*2+1
 const c=new Canvas(size,size).getContext('2d')
 const frame=c.createImageData(size,size),data=frame.data
 const shade=[.125,.625,.875,.375]
 const [red,green,blue]=rgb.match(/../g).map(s=>parseInt(s,16))
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const distance=Math.sqrt((x-radius)**2+(y-radius)**2)/radius
  const level=Math.floor(7*(1-distance)+shade[(x&1)+2*(y&1)])
  if(level<=0)continue
  const i=4*(y*size+x)
  data[i]=red;data[i+1]=green;data[i+2]=blue;data[i+3]=Math.round(255*level/7)
 }
 c.putImageData(frame,0,0)
 return c.canvas
}
export function pixelLight(c,x,y,radius,colour){
 const r=Math.max(1,Math.round(radius)),rgb=colour.slice(1,7)
 const key=rgb+'/'+r
 if(!lights.has(key)){
  if(lights.size>=96)lights.delete(lights.keys().next().value)
  lights.set(key,makeLight(r,rgb,globalThis.OffscreenCanvas??c.canvas.constructor))
 }
 c.save()
 c.imageSmoothingEnabled=false
 if(colour.length===9)c.globalAlpha*=parseInt(colour.slice(7),16)/255
 c.drawImage(lights.get(key),Math.round(x)-r,Math.round(y)-r)
 c.restore()
}
