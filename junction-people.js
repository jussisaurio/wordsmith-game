// Costumes share the town faces and animation. The two hoteliers
// wear matching rose pins.
const ink='#201b31',night='#182147',blue='#304777',steel='#5077a0',
 ice='#86bfda',silver='#c4d6db',white='#fffbec',oak='#793637',
 copper='#d87740',brass='#ed9b47',gold='#ffd276',red='#df453e',wine='#902f42'

function uniform({r,puff,trim}){
 puff(8,2,16,8,wine)
 r(11,3,8,1,red)
 r(9,7,14,2,brass);r(10,7,12,1,gold)
 r(10,9,12,1,ink)
 r(12,5,8,1,gold);trim(14,4,4,4,gold,oak)
 r(15,5,1,1,white)
 for(const x of [11,19])for(const y of [21,24])r(x,y,2,1,gold)
}
function rose({r,d},x,y){
 r(x,y,4,4,wine);r(x,y,3,3,red);r(x+1,y+1,2,1,'#ffb29c')
 d(x+2,y+4,'#50c599')
}

export const junctionCostume={
 bartender({r,puff,trim,wave}){
  // Swept pompadour with a silver streak, dinner jacket and folded towel.
  puff(5,2,21,7,ink);puff(10,1,16,6,ink)
  r(11,2,12,1,steel);r(7,4,9,1,steel)
  for(let i=0;i<5;i++)r(22-i,3+i,3,1,silver)
  for(const x of [7,22])r(x,7,3,5,ink)
  r(14,7,5,1,ink);r(15,8,2,1,ink)
  for(const x of [10,18]){
   r(x,19,4,8,ink);r(x,19,4,3,wine);r(x+1,19,2,2,red)
  }
  r(14,20,4,2,ink);r(15,20,2,1,gold)
  r(11,24,10,3,ink);r(15,24,2,1,gold)
  trim(22,21-wave,7,9,white);r(23,27-wave,5,1,brass)
  r(24,22-wave,1,5,silver)
 },
 grower({r,puff,trim}){
  puff(7,1,18,8,brass);r(9,2,13,2,gold)
  r(7,6,18,2,wine);trim(1,8,30,3,gold)
  puff(21,4,6,5,white);r(23,5,2,2,copper)
  for(const x of [10,20])r(x,18,2,7,oak)
  r(10,21,12,7,oak);r(11,21,10,1,copper)
  r(13,23,6,3,brass);r(13,23,6,1,gold)
 },
 chef({puff,r,oval}){
  puff(7,1,18,8,silver)
  for(const x of [6,12,18])puff(x,x===12?0:1,8,7,white)
  r(9,6,14,4,ink);r(10,6,12,3,white);r(10,8,12,1,silver)
  for(const x of [10,17]){
   oval(x,15,5,2,ink)
   r(x===10?9:22,14,2,2,ink)
  }
  r(12,19,8,2,wine);r(15,20,2,3,red)
  for(const x of [12,19])for(const y of [22,25])r(x,y,2,1,ink)
 },
 tess({puff,r,trim}){
  puff(5,1,22,9,copper);r(9,3,14,2,gold)
  trim(5,7,22,4,oak)
  for(const x of [8,16]){trim(x,5,8,6,brass);r(x+1,6,6,4,blue);r(x+2,6,3,2,ice)}
  for(const x of [10,19]){r(x,18,3,7,oak);r(x+1,21,1,2,gold)}
 },
 mike({r,trim,puff,wave}){
  // Brass cans, sprung headband and a waxed moustache.
  puff(6,0,20,11,brass)
  puff(8,3,16,8,night)
  r(11,4,9,1,steel)
  for(const x of [3,23]){
   trim(x+2,5,3,8,gold)
   puff(x,9,6,9,copper)
   r(x+2,11,2,4,gold)
  }
  for(const x of [10,16])r(x,15,6,2,ink)
  for(const x of [9,21])r(x,14,2,2,ink)
  trim(5,20-wave,7,5,brass)
  trim(1,20-wave,6,5,gold)
 },

 porter(p){
  const {r,trim,wave}=p
  uniform(p)
  for(let i=0;i<8;i++)r(9+i,18+i,3,1,oak)
  trim(14,22,9,6,copper);r(15,24,7,1,oak);r(18,24,2,2,gold)
  // Two jaws of the punch ride with the hand.
  const y=17-wave
  trim(23,y,4,8,steel);trim(23,y-2,7,3,silver)
  trim(24,y+2,6,3,ice);r(24,y,2,4,silver)
 },
 nell(p){
  const {puff,r,trim}=p
  puff(5,6,6,12,copper);puff(21,6,6,12,copper)
  puff(8,2,15,7,gold);r(9,6,14,2,'#137064')
  trim(3,7,26,3,gold);r(5,8,12,1,white)
  rose(p,22,5);rose(p,19,19)
  r(10,23,12,2,'#153c43');trim(14,22,4,4,gold,oak)
 },
 ned(p){
  if(p.costume?.word==='CLOAK')return wrapped(p)
  const {r,trim,puff}=p
  puff(8,2,16,7,gold);r(10,3,9,1,white)
  r(9,6,14,2,wine);trim(5,7,22,3,gold)
  for(const x of [11,17])r(x,15,4,1,oak)
  for(const x of [11,14,17,20])r(x,21,1,5,white)
  rose(p,19,19)
 },
 kit({r,puff,trim,d,costume,skin}){
  puff(6,5,18,7,wine);r(8,6,13,3,red);r(7,8,16,2,oak)
  trim(4,8,11,3,red)
  for(const x of [11,19]){d(x,14,oak);d(x+1,15,oak)}
  r(17,16,7,1,ink);r(22,17,5,1,ink)
  trim(24,12,5,6,oak);r(23,12,7,2,ink);r(24,13,5,1,copper)
  r(10,19,12,2,red);r(11,21,3,4,wine)
  if(costume?.ticket){
   puff(5,16,8,7,'#137064');r(7,17,4,1,'#50c599')
   trim(-6,10,13,7,white)
   r(-4,11,1,5,ink);r(-2,12,7,1,ink);r(-2,14,4,1,ink)
   trim(3,14,5,5,skin[1]);r(4,15,2,2,skin[2])
  }
 },
 projectionist({r,trim,puff}){
  puff(5,3,22,7,wine);r(7,4,18,3,red);r(6,8,20,1,gold)
  trim(14,4,4,4,brass);r(15,5,2,2,white)
  for(const x of [8,17]){
   trim(x,11,7,5,steel);r(x+1,12,4,2,ice);r(x+1,12,1,1,white)
  }
  r(15,12,2,1,ink)
  r(12,19,8,6,white);r(13,20,6,2,ink)
  r(20,19,6,10,ink)
  for(const y of [20,23,26]){r(21,y,1,1,gold);r(24,y,1,1,gold)}
 },
 graves({r,trim}){
  trim(9,1,14,9,'#363048');r(11,2,2,5,'#605173')
  r(10,7,12,2,silver);trim(5,8,22,3,'#363048')
  for(const x of [9,20])r(x,13,3,5,'#363048')
  r(14,17,4,3,ink)
  for(const x of [11,19])r(x,18,2,6,oak)
  trim(10,21,12,6,copper);r(12,24,8,2,oak)
  r(17,20,2,5,gold);r(17,19,2,1,ink)
  trim(22,17,4,10,oak);trim(20,16,9,5,steel);r(21,17,6,1,silver)
 }
}

// The travelling cloak hides his boater. Keep the same dark lining,
// double folds and brass clasp as the loose cloak, even in silver.
function wrapped({r,d,trim,skin,lift,costume}){
 const lining='#512335',fold='#c73650',light='#ff7461'
 for(const x of [10,17]){
  trim(x,21,5,10+lift,skin[1]);r(x+1,23,2,3,skin[2])
  r(x+1,26+lift,3,3,white);r(x+1,27+lift,3,1,wine)
  if(costume.plaid){
   r(x,21,5,8+lift,oak)
   r(x+2,21,1,8+lift,white)
   for(const y of [23,26])r(x,y,5,1,gold)
  }
  trim(x===10?9:17,28+lift,6,3,white)
 }
 // A deep hood frames his face. Only his eyebrows and moustache peek out.
 for(let y=0;y<18;y++){
  const w=[4,6,8,9,10,10,11,11][y]??11
  if(y<6){
   r(16-w,y,2*w,1,ink)
   if(y)r(17-w,y,2*w-2,1,y===1?light:'#e84454')
   continue
  }
  const gap=Math.min(7,y-3,23-y)
  for(const sign of [-1,1]){
   const x=sign<0?16-w:16+gap
   r(x,y,w-gap,1,ink)
   r(x+1,y,w-gap-2,1,'#e84454')
   r(sign<0?x+1:x+w-gap-2,y,1,1,light)
  }
 }
 for(const x of [11,17])r(x,15,4,1,oak)
 r(10,14,2,1,red);r(20,14,2,1,red)
 r(11,10,3,1,skin[2]);r(18,10,3,1,skin[2])
 r(11,10,2,1,ink);r(13,9,2,1,ink);r(19,10,2,1,ink);r(17,9,2,1,ink)
 // Spread the hem wide around a narrow opening at the knees.
 for(let i=0;i<14;i++){
  const w=10+Math.floor(i*.5),gap=Math.max(0,Math.min(7,i-3))
  for(const sign of [-1,1]){
   const x=sign<0?16-w:16+gap
   r(x,17+i,w-gap,1,ink)
   if(i===13)continue
   r(x+1,17+i,w-gap-2,1,lining)
   const edge=sign<0?16-w+1:16+w-5
   r(edge,17+i,4,1,fold)
   r(edge+(sign<0?2:0),17+i,2,1,light)
   if(i>=4)r(sign<0?14-gap:17+gap,17+i,1,1,fold)
  }
 }
 trim(13,17,6,5,gold);r(14,18,3,2,white);d(17,20,brass)
}
