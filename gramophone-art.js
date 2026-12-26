const ink='#0b102b',night='#182147',blue='#304777',steel='#5077a0',
 ice='#86bfda',silver='#bdf7ff',white='#f3ffff',wine='#512335',rust='#a34d30',
 amber='#e58a31',gold='#ffd362',cream='#fff4ae'

function brush(c,x,y){
 c.save()
 c.translate(Math.round(x),Math.round(y))
 function r(a,b,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(a),Math.round(b),w,h)
 }
 function oval(a,b,w,h,color,lean=0){
  for(let i=-h;i<=h;i++){
   const k=Math.round(w*Math.sqrt(1-i*i/(h+.15)**2))
   r(a-k+i*lean,b+i,2*k+1,1,color)
  }
 }
 function box(a,b,w,h,top,face){
  r(a,b,w,h,ink)
  r(a+1,b+1,w-2,h-2,face)
  r(a+1,b+1,w-2,1,top)
 }
 return {r,oval,box}
}

export function gramophone(c,x,y,t=0,playing=false){
 const {r,oval,box}=brush(c,x,y)
 oval(0,-2,31,2,'#0b102b90')
 for(const a of [-21,16])box(a,-7,7,7,gold,rust)
 box(-25,-21,52,18,amber,wine)
 box(-27,-8,56,6,gold,rust)
 box(-18,-17,38,10,amber,rust)
 for(let i=-13;i<17;i+=4)r(i,-14,2,6,wine)
 for(const a of [-23,21])box(a,-19,5,12,cream,amber)
 box(-27,-24,56,7,gold,rust)
 oval(-5,-24,20,5,steel)
 oval(-5,-25,20,5,ink)
 const angle=t*(playing?5:1.75)
 for(const sign of [-1,1]){
  for(let i=8;i<18;i++)r(-6+sign*i*Math.cos(angle),-25+sign*i*.23*Math.sin(angle),3,1,steel)
 }
 oval(-5,-25,6,2,playing?gold:rust)
 r(-6,-28,2,4,white)
 // Brass elbow, pivot and needle.
 box(17,-42,10,21,cream,rust)
 r(19,-40,3,17,gold)
 for(const b of [-35,-28])box(15,b,14,5,cream,amber)
 for(let i=0;i<14;i++)r(18-i,-32+Math.floor(i/3),2,3,steel)
 oval(5,-28,3,3,ink)
 oval(5,-28,2,2,silver)
 // Flared horn with a tilted bell and ribbed throat.
 for(let i=0;i<38;i++){
  const h=4+Math.round(15*(1-i/38)**3),a=i-13,b=-50+Math.round(i*.3)
  r(a,b-h,1,2*h+1,ink)
  r(a,b-h+1,1,2*h-1,rust)
  r(a,b-h+1,1,h,gold)
  r(a,b-h+2,1,2,cream)
  r(a,b+1,1,2,amber)
 }
 for(const [w,h,color] of [[17,21,ink],[16,20,cream],[15,18,amber],[14,17,gold],[13,16,rust],[11,14,wine],[9,12,rust],[7,10,amber]]){
  oval(-12,-51,w,h,color,-.36)
 }
 oval(-8,-49,7,9,wine,-.36)
 oval(-7,-48,5,7,ink,-.36)
 if(playing)for(let i=0;i<2;i++){
  const u=(t*1.3+i)%2,a=-20-u*6,b=-50-u*9
  oval(a,b,3,2,silver)
  r(a+2,b-8,2,8,silver)
  r(a+3,b-8,4,3,silver)
 }
 c.restore()
}

// The fence follows the platform edge. Its only break is one paving tile.
export function railing(c,x,y,opening){
 const {r}=brush(c,x,y)
 if(!opening)c.scale(-1,1)
 for(const d of [-1,1]){
  const length=d>0?116:64
  for(let i=opening?18:0;i<length;i++){
   const j=i*d
   r(-9,j,31,1,night)
   r(-9,j,3,1,steel);r(-9,j,1,1,ice)
   r(-5,j,5,1,blue)
   if(i%12===0)r(-9,j,10,1,ink)
   if(i%8===0){
    r(1,j,11,3,blue);r(3,j,6,1,steel)
    r(11,j-1,4,4,ink);r(11,j-1,2,2,silver)
   }
  }
  const edge=opening?18:0
  r(0,d>0?edge:-length,3,length-edge,ink)
  r(1,d>0?edge:-length,1,length-edge,steel)
 }
 c.restore()
}

export function gate(c,x,y,t,open=false){
 const {r,box,oval}=brush(c,x,y)
 for(const d of [-1,1]){
  // Two short leaves retract against the stone posts.
  const lengthOpen=Math.round(17*(1-open))
  for(let i=1;i<=lengthOpen;i++){
   const j=(17-i)*d
   r(-5,j,9,1,ink)
   r(-4,j,1,1,steel);r(2,j,1,1,blue)
   if(i%5===1){r(-7,j,13,2,ink);r(-6,j,11,1,steel)}
  }
  const py=d*20
  box(-8,py-5,16,11,ice,blue)
  box(-6,py-8,12,10,silver,blue)
  r(-3,py-6,6,4,ice);r(-2,py-6,3,2,white)
 }
 if(!open){
  oval(-2,-5,5,6,ink);oval(-2,-5,4,5,silver);oval(-2,-5,2,3,ink)
  box(-9,-4,15,12,cream,'#b17a44')
  r(-7,-3,11,8,'#e1ae64');r(-7,-3,11,1,cream)
  r(-3,-1,3,3,ink);r(-2,2,1,3,ink)
 }
 c.restore()
}

export function picture(c,x,y,full){
 const {r,oval,box}=brush(c,x,y)
 box(-29,-23,59,46,cream,rust)
 box(-26,-20,53,40,gold,full?'#82d8ea':night)
 for(const a of [-28,24])for(const b of [-22,17])box(a,b,5,5,cream,amber)
 if(full){
  oval(-14,-10,5,5,cream)
  r(-25,-4,51,5,'#4e9e84')
  r(-25,0,51,19,'#24768a')
  for(let i=0;i<24;i++)r(i*17%47-25,1+i*7%17,4,1,'#77dec4')
  for(let a=-24;a<0;a+=8)box(a,4,4,14,gold,wine)
  box(-25,6,26,6,gold,rust)
  // Herring Quay's red pennant and striped canopy.
  r(6,-16,2,18,wine)
  for(let i=0;i<12;i++)r(8+i,-16,1,6-Math.floor(i/2),'#ed4130')
  box(-3,-7,20,14,gold,wine)
  for(let i=0;i<6;i++)r(-2+i*3,-6,3,5,i%2?cream:'#36baac')
  r(1,0,12,5,amber)
  for(let i=0;i<8;i++)r(-6+i,5+i,29-i*2,1,[ink,cream,cream,rust,'#d44035','#d44035',wine,ink][i])
  oval(3,7,3,3,cream)
  oval(3,7,1,1,wine)
 }else{
  for(const a of [-25,25])for(const b of [-18,18]){
   for(let i=0;i<6;i++)r(a<0?a:a-i,b<0?b+5-i:b-5+i,i+1,1,steel)
  }
 }
 c.restore()
}

export function token(c,word,t=0){
 if(word==='QUAY'){
  c.save()
  c.scale(.5,.5)
  picture(c,32,32,true)
  c.restore()
 }else if(word==='KEY'){
  const {oval,r}=brush(c,0,0)
  for(const [size,color] of [[3,ink],[2,amber],[1,gold]]){
   for(let i=0;i<17;i++)r(8+i-size,24-i-size,size*2+1,size*2+1,color)
   for(const a of [5,11])for(let i=0;i<5;i++)r(a+i-size+1,30-a+i-size,size*2-1,size*2,color)
  }
  for(const [w,color] of [[7,ink],[6,amber],[5,gold],[3,ink]])oval(23,8,w,w,color)
  r(20,3,5,2,cream)
  r(21,4,2,2,white)
  for(let i=0;i<10;i++)r(6+i,23-i,2,1,cream)
  c.restore()
 }else return false
 return true
}
