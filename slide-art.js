// The viewfinder, developed slide and inventory icon use the same 20×12 crop.
export function thumbnail(c,subject,x,y){
 const r=(a,b,w,h,color)=>{c.fillStyle=color;c.fillRect(x+a,y+b,w,h)}
 const ink='#24203a',light='#fff4bc',gold='#ffb846'
 r(0,0,20,12,'#ba6281');r(0,5,20,5,'#ff9961');r(0,10,20,2,'#326690')
 if(subject==='lighthouse'||subject==='monochrome'){
  r(0,0,20,5,'#583769');r(0,4,20,1,light)
  r(8,3,4,7,light);r(8,6,4,2,'#b73140')
  r(7,1,6,3,ink);r(9,2,2,1,gold);r(6,9,8,2,ink)
  if(subject==='monochrome'){
   c.save()
   c.globalCompositeOperation='saturation'
   r(0,0,20,12,'#000')
   c.restore()
  }
 }else if(subject==='ship'){
  for(const a of [6,12]){
   r(a,2,2,5,ink);r(a,3,2,1,light)
  }
  r(4,6,12,2,light);r(1,8,18,1,ink);r(3,9,14,1,ink);r(9,7,3,3,gold)
 }else if(subject==='rocks'){
  for(const [u,h] of [[5,5],[11,8],[16,3]])for(let i=0;i<h;i++){
   const k=1+(i>>1)
   r(u-k,10-h+i,2*k,1,ink);r(u-k,10-h+i,k,1,gold)
  }
  r(2,2,2,1,ink);r(4,3,1,1,ink);r(5,2,2,1,ink)
 }
}
