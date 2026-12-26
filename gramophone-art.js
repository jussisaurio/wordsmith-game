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
 const angle=playing?t*5:0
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

export function gate(c,x,y,t=0,open=false){
 const {r,oval,box}=brush(c,x,y)
 if(open){
  for(let i=0;i<8;i++){
   const w=9+i*3,b=-32+i*4
   r(-w,b,w*2,4,blue)
   r(-w,b,w*2,2,ice)
   r(-w+4,b,w*2-8,1,silver)
  }
  const glow=c.createRadialGradient(0,-34,1,0,-34,33)
  glow.addColorStop(0,'#efffffef')
  glow.addColorStop(1,'#86ffff00')
  r(-33,-67,66,66,glow)
  for(let i=0;i<12;i++)r(i*19%41-20,-24-(i*7+t*6)%36,2,2,white)
 }
 for(const sign of [1,-1]){
  c.save()
  c.scale(sign,1)
  box(32,-73,10,73,ice,night)
  r(34,-70,2,65,steel)
  for(const b of [-76,-66,-10])box(30,b,14,7,silver,blue)
  oval(37,-80,5,5,ink)
  oval(37,-80,3,3,open?silver:gold)
  r(36,-83,2,2,white)
  if(open){c.translate(25,0);c.scale(.25,1)}
  for(let a=1;a<34;a+=8){
   const b=-79+Math.floor(a*a/70)
   r(a,b,4,-b-4,ink)
   r(a,b,1,-b-5,steel)
   for(let j=0;j<4;j++)r(a+1-j,b-7+2*j,2+j*2,2,ink)
   r(a+1,b-7,1,5,ice)
   for(const k of [-22,b+16]){
    oval(a+5,k,4,5,ink)
    oval(a+5,k,2,3,blue)
    r(a+4,k-4,3,1,ice)
   }
  }
  for(let a=0;a<35;a++){
   const b=-74+Math.floor(a*a/70)
   r(a,b,1,6,ink)
   r(a,b,1,1,silver)
   r(a,b+2,1,1,blue)
  }
  for(const b of [-45,-15])box(-1,b,36,6,ice,night)
  c.restore()
 }
 if(!open){
  oval(0,-52,11,12,ink)
  oval(0,-52,9,10,gold)
  oval(0,-52,6,7,ink)
  box(-15,-49,31,24,cream,rust)
  r(-13,-47,27,19,amber)
  r(-12,-47,25,15,gold)
  for(const a of [-11,10])for(const b of [-45,-33])r(a,b,2,2,cream)
  oval(0,-41,4,4,ink)
  r(-2,-39,5,6,ink)
  r(-3,-34,7,3,ink)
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
