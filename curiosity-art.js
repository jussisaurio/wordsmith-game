const ink='#0b102b',blue='#304777',steel='#5077a0',ice='#86bfda',silver='#bdf7ff',
 white='#f3ffff',rust='#a34d30',gold='#ffd362',cream='#fff4ae'

export function curiosity(c,word,t=0,brush){
 if(!['GLASS EGG','GLASS CLOCK','EYE','GLASS EYE','EYEGLASS','SWINE','GOOSE','GOOSE EGG'].includes(word))return false
 const {r,oval}=brush(c,16,16)
 function disc(x,y,a,color){oval(x,y,a,a,color)}
 function glint(x,y){
  const n=1+Math.round(1+Math.cos(t*4))
  r(x-n,y,n*2+1,1,white);r(x,y-n,1,n*2+1,white)
 }
 if(word==='GOOSE EGG'){
  for(let y=-15;y<=14;y++){
   const w=Math.round((11.5+.18*y)*Math.sqrt(1-((y+.5)/14.8)**2))
   r(-w,y,2*w+1,1,ink)
   if(w>1)r(1-w,y,2*w-1,1,silver)
   if(w>2&&y<12)r(1-w,y,2*w-3,1,white)
  }
  // Square-ended scorecard numeral.
  r(-4,-7,9,17,ink);r(-6,-5,13,13,ink)
  r(-2,-4,5,11,white);r(-3,-3,7,9,white)
 }else if(word==='GOOSE'){
  const bob=Math.round(Math.sin(t*5)),orange='#ff9f31'
  for(const x of [-4,4]){
   const y=10+(x<0?bob:-bob)
   r(x-1,7,3,7,ink);r(x-4,y+1,6,3,ink)
   r(x,8,1,5,orange);r(x-3,y+2,4,1,orange)
  }
  r(10,-1,5,5,ink);r(10,0,4,4,white)
  oval(2,5,11,7,ink);oval(2,5,10,6,white)
  oval(3,5,7,4,silver);oval(3,4,7,3,white)
  r(-10,-8+bob,7,15-bob,ink);r(-9,-9+bob,5,16-bob,white)
  disc(-7,-10+bob,5,ink);disc(-7,-10+bob,4,white)
  r(-15,-10+bob,6,5,ink);r(-15,-9+bob,6,3,orange)
  r(-8,-12+bob,2,3,ink);r(-9,-13+bob,4,1,ink)
 }else if(word==='GLASS EGG'){
  for(let y=-14;y<=14;y++){
   const k=Math.round((11+y*.2)*Math.sqrt(1-(y/14.2)**2))
   r(-k,y,k*2+1,1,ink)
   if(k>2)r(1-k,y,k*2-1,1,y<0?silver:ice)
   if(k>4)r(3-k,y,k*2-5,1,steel)
   if(k>6)r(4-k,y,k*2-8,1,'#21395a')
  }
  for(let i=0;i<9;i++)r(-6+Math.floor(i*i/16),-i,2,1,white)
  r(-6,2,2,3,silver);r(-3,10,7,1,silver);r(5,7,2,2,white)
  glint(7,-8)
 }else if(word==='GLASS CLOCK'){
  for(const [a,color] of [[15,ink],[14,silver],[13,steel],[12,blue]])disc(0,0,a,color)
  for(const [x,y,d] of [[-5,3,1],[4,5,-1]]){
   for(let i=0;i<8;i++){
    const a=t*d+i*Math.PI/4
    r(x-1+4*Math.cos(a),y-1+4*Math.sin(a),2,2,gold)
   }
   disc(x,y,3,gold);disc(x,y,2,blue);disc(x,y,1,ice)
  }
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   r(11*Math.cos(a)-1,11*Math.sin(a)-1,2,2,white)
  }
  for(let i=0;i<9;i++)r(i*.63-1,-i,3,2,white)
  for(let i=0;i<6;i++)r(-i-1,-i*.7,3,2,white)
  disc(0,0,2,ink);disc(0,0,1,gold)
  glint(-10,-8)
 }else if(word==='EYE'){
  const h=Math.min(9,Math.round(Math.abs(t%3-2.7)*70))
  oval(0,0,15,h+1,ink)
  if(h>0){
   oval(0,0,13,h,white)
   oval(0,0,8,h,ink);oval(0,0,7,h-1,ice)
   oval(0,0,5,Math.min(h,5),ink)
   if(h>4)r(-3,-4,3,3,white)
  }
 }else if(word==='GLASS EYE'){
  disc(0,0,14,ink);disc(0,0,13,steel);disc(-1,-1,12,ice);disc(-2,-2,10,silver)
  const x=Math.round(5*Math.cos(t*2)),y=Math.round(4*Math.sin(t*2))
  disc(x,y,7,ink);disc(x,y,6,steel);disc(x,y,4,ink)
  r(x-2,y-3,2,2,white);r(-10,-5,2,5,white)
  glint(-7,-8)
 }else if(word==='EYEGLASS'){
  for(let i=0;i<12;i++){
   const x=6+Math.round(6*Math.sin(i*.25)),y=4+i
   r(x-1,y,3,1,ink);r(x,y,1,1,i%2?rust:gold)
  }
  disc(6,5,3,ink);disc(6,5,2,gold)
  for(const [a,color] of [[12,ink],[11,gold],[10,rust],[9,ink],[8,'#82c8ff77']])disc(-3,-3,a,color)
  for(let i=0;i<10;i++){
   r(-9+i,0-i,3,1,silver);r(-6+i,2-i,1,1,white)
  }
  glint(-10,-10)
 }else{
  const pink='#ff998c',dark='#b84f62',rose='#ffced0',hop=Math.round(Math.sin(t*7))
  for(const x of [-10,-5,3,8]){
   const y=8+(x%2?hop:-hop)
   r(x,y,4,6,ink);r(x+1,y,2,4,pink)
  }
  oval(12,-2+hop,3,3,ink);oval(12,-2+hop,2,2,pink);disc(12,-2+hop,1,ink)
  oval(3,2,10,9,ink);oval(3,2,9,8,dark);oval(4,0,8,6,pink)
  r(4,-5,4,1,rose)
  c.translate(0,hop)
  for(const x of [-12,0]){
   for(let i=0;i<7;i++){
    r(x-3,-12+i,2+i,1,ink)
    if(i>0)r(x-2,-12+i,i,1,dark)
   }
  }
  oval(-6,0,9,9,ink);oval(-6,0,8,8,pink)
  for(const x of [-12,-5]){
   r(x,-4,3,4,ink);r(x,-4,1,1,white)
  }
  oval(-9,4,6,4,ink);oval(-9,4,5,3,rose)
  for(const x of [-12,-8])r(x,3,2,3,'#762d49')
  r(-2,1,3,2,dark)
 }
 c.restore()
 return true
}
