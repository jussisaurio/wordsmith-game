// Estimate a pop by counting high-contrast pixels with no nearby match
// in the adjacent frame. Scan overlapping windows so a tile boundary
// cannot split a single large change into four insignificant ones.
export function discontinuity(a,b,width=480,height=320){
 const stride=16,cols=Math.ceil(width/stride)+1
 const counts=new Uint16Array(cols*(Math.ceil(height/stride)+1))
 let peak=0,x=0,y=0
 function near(pixels,c,u,v){
  for(let j=Math.max(v-2,0);j<=Math.min(v+2,height-1);j++)
   for(let i=Math.max(u-2,0);i<=Math.min(u+2,width-1);i++)
    if(pixels[j*width+i]===c)return true
  return false
 }
 for(let p=0;p<a.length;p++){
  const m=a[p],n=b[p]
  if(m===n)continue
  const gap=Math.abs((m&255)-(n&255))+Math.abs((m>>8&255)-(n>>8&255))+Math.abs((m>>16&255)-(n>>16&255))+Math.abs((m>>>24)-(n>>>24))
  if(gap<100)continue
  const u=p%width,v=Math.floor(p/width)
  if(near(a,n,u,v)&&near(b,m,u,v))continue
  const cell=Math.floor(u/stride)+Math.floor(v/stride)*cols
  for(const k of [cell,cell+1,cell+cols,cell+cols+1]){
   if(++counts[k]<=peak)continue
   peak=counts[k]
   x=(k%cols-1)*stride
   y=(Math.floor(k/cols)-1)*stride
  }
 }
 return {peak,x:Math.max(0,x),y:Math.max(0,y)}
}
