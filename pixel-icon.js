// Pick a representative existing colour from each 2x2 cell. Packed RGBA
// comparisons avoid allocating a list and four filters for every output pixel.
// Only equality and copying use packed values, so byte order doesn't matter.
const cell=[0,1,32,33]
const packed=bytes=>new Uint32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4)
export function thumbnail(source,dest){
 const input=source.getImageData(0,0,32,32).data
 const frame=dest.createImageData(16,16)
 const pixels=packed(input),out=packed(frame.data)
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const i=2*(y*32+x)
  let best=0,score=-Infinity,coverage=0
  for(let n=0;n<4;n++){
   const p=i+cell[n],b=p*4
   if(input[b+3]<80)continue
   coverage++
   const color=pixels[p]
   const votes=(pixels[i]===color)+(pixels[i+1]===color)+(pixels[i+32]===color)+(pixels[i+33]===color)
   // Prefer repeated colours, then darker edges, then reading order.
   const rank=votes*1024-(input[b]+2*input[b+1]+input[b+2])
   if(rank>score){best=color;score=rank}
  }
  if(coverage>=2)out[16*y+x]=best
 }
 dest.putImageData(frame,0,0)
}
