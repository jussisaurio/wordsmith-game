// Fixed scenery remains after the player removes the word sitting on it.
export function celebration(box,x,y){
 const ink='#301f32',cream='#fff0c1',gold='#ffd25d',berry='#a12d55',rose='#ff7082'
 const r=(a,b,w,h,c)=>box(x+a,y+b,w,h,c)
 r(-20,10,42,6,'#38213066')
 for(const a of [-19,15]){
  r(a,-38,5,52,ink);r(a+1,-36,3,48,'#995039');r(a+1,-36,1,47,gold)
  r(a,-40,5,5,ink);r(a+1,-39,3,3,gold)
 }
 // Pairs of wedding pennants flank a heart on the sagging garland.
 for(let i=-16;i<=16;i++){
  const b=-33-Math.floor(i*i/53)
  r(i,b,1,3,ink);r(i,b,1,1,gold)
 }
 for(const d of [-1,1]){
  for(let i=0;i<7;i++){
   const w=3-Math.floor(i/2)
   r(d*10-w-1,i-34,2*w+3,2,ink)
   r(d*10-w,i-34,2*w+1,1,cream)
  }
 }
 function heart(b){
  for(const [i,w] of [3,4,4,3,2,1,0].entries()){
   r(-w-1,b+i,2*w+3,2,berry);r(-w,b+i,2*w+1,1,rose)
  }
  r(0,b,1,1,berry);r(-3,b+1,2,1,cream)
 }
 heart(-35)
 r(-21,-6,43,17,ink);r(-20,-5,41,5,'#b15847');r(-20,-5,41,2,'#ffb35a')
 r(-19,0,39,9,berry);r(-19,0,39,7,cream);r(-19,7,39,1,gold)
 for(const a of [-16,-10,9,15])r(a,1,2,6,'#edac82')
 heart(1)
}
export function woodshed(box,x,y){
 const ink='#301f32',beam='#915133',edge='#edac62',roof='#28545e'
 const r=(a,b,w,h,c)=>box(x+a,y+b,w,h,c)
 r(-20,10,42,6,'#38213066')
 r(-19,-18,38,28,ink)
 for(let i=0;i<5;i++){
  r(-17+i*7,-16,6,26,'#583432')
  r(-16+i*7,-16,1,26,'#714035')
 }
 for(const a of [-20,16]){
  r(a,-20,5,33,ink);r(a+1,-17,3,28,beam);r(a+1,-15,1,23,edge)
 }
 r(-21,9,43,5,ink);r(-20,9,41,3,beam);r(-20,9,41,1,edge)
 for(let j=0;j<3;j++){
  const w=17+j*3
  r(-w,-29+j*5,w*2,7,ink)
  for(let i=-w+1;i<w-1;i+=7){
   r(i,-28+j*5,Math.min(6,w-i-1),4,roof)
   r(i,-28+j*5,Math.min(6,w-i-1),1,'#68a08a')
  }
 }
 r(-23,-14,46,3,ink);r(-22,-14,44,1,edge)
}
export function hearthShelf(box,x,y){
 box(x-17,y+8,35,6,'#311e2e')
 box(x-16,y+9,33,3,'#974730')
 box(x-16,y+8,33,2,'#ffc079')
 for(const d of [-13,10])box(x+d,y+13,4,4,'#532c2e')
}
