const ink='#20182e',plum='#432334',oak='#793637',cedar='#ac5337',copper='#d87740',
 brass='#ed9b47',gold='#ffd276',ivory='#fff6ca',steel='#668297'

export function cameraExhibit(c,t,elapsed=Infinity,reduce=false){
 c.save()
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function panel(x,y,w,h,body,lip=copper){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,body)
  r(x+1,y+1,w-2,1,lip);r(x+1,y+1,1,h-2,lip)
 }
 // Velvet display table and geared rail.
 r(350,218,91,7,'#31132b55')
 for(const x of [355,426]){
  panel(x,208,10,16,oak);panel(x-1,218,12,6,cedar,gold)
 }
 panel(345,194,100,20,oak,brass)
 panel(346,194,98,15,'#183a42',gold)
 r(349,196,92,9,'#286057')
 panel(382,202,26,6,cedar,gold)
 panel(359,199,76,5,oak,gold)
 for(let x=363;x<433;x+=4)r(x,202,2,1,brass)
 // Brass barrel and bellows.
 panel(349,183,22,14,brass,gold)
 r(350,186,18,2,ivory);r(350,193,18,3,copper)
 for(const x of [349,360])panel(x,181,5,18,cedar,gold)
 panel(344,182,7,16,steel,'#cbf3f6')
 r(345,185,3,10,ink);r(345,185,2,3,ivory)
 for(let i=0;i<7;i++){
  const x=374+i*5
  panel(x,181-i,6,18+i,'#36283e',steel)
  r(x+3,184-i,1,13+i,ink)
 }
 panel(368,177,9,23,cedar,gold)
 for(const y of [180,194]){r(371,y,3,3,brass);r(371,y,2,1,ivory)}
 panel(386,173,10,6,oak,gold)
 r(388,174,6,2,brass)
 // Withdraw the plate, hold it clear of the socket, then slide it home.
 plateHolder(c,407,179,true,reduce&&Number.isFinite(elapsed)?1:elapsed)
 c.restore()
}

export function plateHolder(c,x0,y0,plate,elapsed=Infinity){
 c.save();c.translate(x0-407,y0-179)
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function panel(x,y,w,h,body,lip=copper){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,body)
  r(x+1,y+1,w-2,1,lip);r(x+1,y+1,1,h-2,lip)
 }
 panel(407,179,30,22,oak,gold)
 panel(410,181,24,18,ink,steel)
 if(plate){
  const lift=Math.max(0,Math.min(1,elapsed/.55,(2.5-elapsed)/1.2))
  const y=182-Math.round(21*lift)
  panel(411,y-2,22,4,cedar,gold)
  panel(412,y,20,16,'#509295','#cbf3f6')
  r(413,y+14,18,1,'#93dce3');r(430,y+1,1,14,'#93dce3')
  for(let i=0;i<12;i++){
   r(425-i,y+2+i,3,1,'#ddffffaa')
   r(429-i,y+2+i,1,1,'#ddffffaa')
  }
  r(413,y+1,5,1,ivory)
 }
 panel(410,197,24,3,cedar,gold)
 c.restore()
}
