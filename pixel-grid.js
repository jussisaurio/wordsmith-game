// The pixel address belongs to the destination, not the sprite. Keep camera
// maths continuous until rasterization, even across nested mirrors and zooms.
const contexts=new WeakMap()
export function pixelGrid(canvas,options){
 const raw=canvas.getContext('2d',options)
 if(!contexts.has(raw))contexts.set(raw,new Grid(raw))
 return contexts.get(raw)
}
const {round,abs}=Math
function edge(p,scale,origin){
 return (round(p*scale+origin)-origin)/scale
}
class Grid{
 constructor(raw){
  this.raw=raw
  this.canvas=raw.canvas
  raw.imageSmoothingEnabled=false
  for(const name of ['save','beginPath','clip','fill','arc','getTransform','getImageData','putImageData',
   'createRadialGradient','createLinearGradient','fillText']){
   if(raw[name])this[name]=raw[name].bind(raw)
  }
  for(const name of ['translate','rotate','scale','setTransform','resetTransform','restore']){
   this[name]=(...args)=>{
    this.matrix=null
    raw[name](...args)
   }
  }
 }
 bounds(op,x,y,w,h){
  const m=this.matrix??=this.raw.getTransform()
  // Quarter turns swap the destination axes. Oblique sprites are composed
  // on a native tile by pixelSprite before rotation.
  if(abs(m.a)<1e-6&&abs(m.d)<1e-6&&m.b&&m.c){
   const u=edge(x,m.b,m.f),v=edge(y,m.c,m.e)
   return this.raw[op](u,v,edge(x+w,m.b,m.f)-u,edge(y+h,m.c,m.e)-v)
  }
  if(abs(m.b)>1e-6||abs(m.c)>1e-6||!m.a||!m.d)return this.raw[op](x,y,w,h)
  if(m.a===1&&m.d===1&&Number.isInteger(m.e)&&Number.isInteger(m.f))
   return this.raw[op](round(x),round(y),round(x+w)-round(x),round(y+h)-round(y))
  const left=edge(x,m.a,m.e),top=edge(y,m.d,m.f)
  this.raw[op](left,top,edge(x+w,m.a,m.e)-left,edge(y+h,m.d,m.f)-top)
 }
 fillRect(x,y,w,h){this.bounds('fillRect',x,y,w,h)}
 clearRect(x,y,w,h){this.bounds('clearRect',x,y,w,h)}
 rect(x,y,w,h){this.bounds('rect',x,y,w,h)}
 drawImage(image,...coords){
  const m=this.matrix??=this.raw.getTransform()
  if(abs(m.b)<1e-6&&abs(m.c)<1e-6&&m.a&&m.d){
   const i=coords.length===8?4:0
   coords[i]=edge(coords[i],m.a,m.e)
   coords[i+1]=edge(coords[i+1],m.d,m.f)
  }
  this.raw.drawImage(image,...coords)
 }
}
for(const name of ['fillStyle','globalAlpha','globalCompositeOperation','filter','imageSmoothingEnabled','font','textAlign','textBaseline']){
 Object.defineProperty(Grid.prototype,name,{
  get(){return this.raw[name]},
  set(value){this.raw[name]=value}
 })
}
