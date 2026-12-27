const ink='#20182e',plum='#432334',oak='#793637',cedar='#ac5337',copper='#d87740',
 brass='#ed9b47',gold='#ffd276',ivory='#fff6ca',jade='#286057',teal='#183a42',
 red='#e34432',mint='#84bca2'

export function modelRail(c,t,elapsed=Infinity,reduce=false){
 c.save()
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function disc(x,y,radius,color){
  for(let i=-radius;i<=radius;i++){
   const w=Math.round(Math.sqrt(radius*radius-i*i))
   r(x-w,y+i,w*2+1,1,color)
  }
 }
 const age=!Number.isFinite(elapsed)?0:reduce?5:elapsed
 const phase=(start,duration)=>Math.max(0,Math.min(1,(age-start)/duration))
 const noon=phase(0,1.4),points=phase(1.7,.35),run=phase(2.4,2.4)
 // Brass-edged table and landscape.
 r(45,216,159,12,'#31132b66')
 r(42,184,161,40,ink);r(43,185,159,38,oak);r(43,185,159,32,brass)
 r(45,187,155,28,teal);r(46,188,153,26,jade)
 r(43,216,159,1,gold);r(43,218,159,1,plum)
 for(const x of [48,119,195])r(x,220,3,2,brass)
 for(const [x,y] of [[53,192],[60,191],[148,191],[184,189],[192,192]]){
  r(x-1,y-6,3,7,plum)
  for(let i=0;i<11;i++){
   const w=Math.floor(i/2)
   r(x-w,y-14+i,w*2+1,1,ink);r(x-w,y-14+i,w+1,1,jade)
   r(x-w,y-14+i,1,1,mint)
  }
 }
 // Station clock.
 const cx=87,cy=174
 r(cx-6,182,13,10,ink);r(cx-4,182,9,10,cedar);r(cx-3,182,2,10,brass)
 r(cx-10,190,21,3,ink);r(cx-9,190,19,1,gold)
 for(const [size,color] of [[14,ink],[13,brass],[11,plum],[10,ivory]])disc(cx,cy,size,color)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  r(cx+9*Math.sin(a),cy-9*Math.cos(a),1,1,oak)
 }
 for(let i=0;i<=6;i++)r(cx-i*.12*(1-noon),cy-i,2,2,ink)
 const a=(noon-1)*Math.PI/6
 for(let i=0;i<=9;i++)r(cx+i*Math.sin(a),cy-i*Math.cos(a),1,1,red)
 disc(cx,cy,1,plum)
 // Switch stand and moving rail blades.
 const arm=points*2-1
 r(118,190,17,4,ink);r(119,190,15,2,copper)
 for(let i=0;i<14;i++)r(125+i*arm*.7,190-i,4,2,ink)
 for(let i=0;i<14;i++)r(126+i*arm*.7,190-i,1,1,gold)
 const knob=127+Math.round(arm*10)
 disc(knob,176,5,ink);disc(knob,176,4,red);r(knob-2,174,3,2,ivory)
 for(let x=48;x<=197;x++){
  const offset=Math.min(11,Math.max(0,Math.floor((x-114)/3)))
  for(const dy of offset?[offset,0]:[0]){
   if(x%5<2)r(x,194+dy,1,10,plum)
   for(const y of [195,201]){
    r(x,y+dy,1,2,ink);r(x,y+dy,1,1,mint)
   }
  }
  if(x>=114&&x<=147)for(const y of [195,201])r(x,y+Math.round(offset*points),1,2,gold)
 }
 // Tin engine.
 const x=51+Math.round(118*run*run*(3-2*run))
 const y=201+Math.min(11,Math.max(0,Math.round((x+14-114)/3)))
 r(x,y-17,13,14,ink);r(x+1,y-16,11,11,red)
 r(x+3,y-15,7,6,teal);r(x+3,y-15,2,5,mint)
 r(x-2,y-19,17,3,ink);r(x-1,y-19,15,1,gold)
 r(x+19,y-17,5,9,ink);r(x+17,y-18,9,3,ink);r(x+18,y-18,7,1,brass)
 r(x+12,y-11,14,8,ink);r(x+13,y-10,11,6,red);r(x+13,y-9,11,1,brass)
 r(x+16,y-10,2,6,gold);r(x+26,y-9,2,3,ivory)
 r(x-1,y-5,30,3,ink);r(x,y-5,28,1,copper)
 for(const dx of [5,14,23]){
  disc(x+dx,y-2,3,ink);disc(x+dx,y-2,1,brass)
 }
 if(run>0&&run<1){
  for(let i=0;i<3;i++){
   const puff=(t*2+i/3)%1
   disc(x+21-Math.round(10*puff),y-21-Math.round(10*puff),1+i,ivory)
  }
 }
 c.restore()
}
