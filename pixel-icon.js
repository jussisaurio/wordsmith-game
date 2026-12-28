// Pick a representative *existing* colour in each 2x2 cell. Prefer paired
// pixels, then the darker edge. No averaged colours or translucent fringes.
export function thumbnail(source,dest){
 const input=source.getImageData(0,0,32,32).data
 const frame=dest.createImageData(16,16)
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const i=8*(y*32+x),block=[i,i+4,i+128,i+132]
  let best=-1,score=-Infinity,coverage=0
  for(const p of block){
   if(input[p+3]<80)continue
   coverage++
   const tone=input[p]+2*input[p+1]+input[p+2]
   const votes=block.filter(j=>input[j]===input[p]&&input[j+1]===input[p+1]&&input[j+2]===input[p+2]&&input[j+3]===input[p+3]).length
   const rank=votes*1024-tone
   if(rank>score){best=p;score=rank}
  }
  if(coverage>=2)frame.data.set(input.subarray(best,best+4),4*(16*y+x))
 }
 dest.putImageData(frame,0,0)
}
