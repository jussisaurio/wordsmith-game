import {tools} from './works-art.js'

// Across the inlet, the same striped tower seen on the seaside reel.
export function distantLight(c,x,y){
 const {r,glow}=tools(c)
 c.save();c.translate(0,y-40)
 const slate='#26374d'
 for(let i=0;i<24;i++){
  const w=3+Math.floor(i/9)
  r(x-w,15+i,2*w+1,1,slate)
  r(x-w+1,15+i,2*w-1,1,i%10<5?'#fff2bf':'#ea4939')
  r(x+w-2,15+i,2,1,'#41193755')
 }
 for(const y of [19,29])r(x-1,y,2,3,slate)
 r(x,3,1,5,slate)
 for(let i=0;i<5;i++)r(x-i,5+i,2*i+1,1,slate)
 r(x-4,9,9,6,slate);r(x-3,10,7,4,'#fff6ca')
 r(x-6,14,13,2,slate)
 glow(x,12,11,'#ffec7edb')
 for(const [a,w,h] of [[-8,5,3],[6,6,4],[0,6,6]]){
  for(let i=0;i<h;i++)r(x+a-w+i,39-i,2*(w-i)+1,1,slate)
 }
 r(x-15,40,26,1,'#beebd5');r(x+6,42,9,1,'#74d4bf')
 c.restore()
}

const ink='#201d38',brick='#ac5140',shadow='#663349',jade='#268e84',mint='#87d8b8',
 brass='#ffc15f',paper='#fff1b2'

export function clockTower(c,x,y,ruined=false){
 const {r,oval,line}=tools(c)
 c.save();c.translate(x,y)
 // Copper spire, sandstone piers and a brass-rimmed dial.
 if(!ruined){
  r(-1,-54,2,12,ink);r(-1,-54,2,3,brass)
  for(let i=0;i<14;i++){
   r(-i,-49+i,2*i+1,1,ink)
   if(i>1){
    r(1-i,-49+i,i,1,jade)
    r(1-i,-49+i,1,1,mint)
   }
  }
 }
 if(ruined){
  for(let i=0;i<23;i++){
   const h=i<6?4-Math.floor(i/2):i<13?i%2-3:i<20?i%3:i%2-1
   r(i-11,-36-h,1,36+h,ink)
  }
 }else r(-11,-36,23,36,ink)
 r(-10,-33,19,32,shadow);r(-10,-33,12,32,brick)
 for(const i of [-10,7]){
  r(i,-34,3,34,brick);r(i,-34,1,32,brass)
  for(let j=0;j<4;j++)r(i,-5-4*j,3,1,shadow)
 }
 for(const i of [-35,-15]){
  if(ruined&&i===-35){
   r(-13,i,9,3,ink);r(-12,i,7,1,brass)
  }else{
   r(-13,i,27,3,ink);r(-12,i,24,1,brass)
  }
 }
 for(const i of [-5,1]){
  r(i,-10,4,9,ink)
  if(!ruined)r(i+1,-9,2,6,brass)
 }
 for(const [w,col] of [[9,ink],[8,brass],[7,ink],[6,ruined?'#c5ae89':paper]])oval(0,-25,w,w,col)
 line(0,-25,0,-30,1,ink);line(0,-25,4,-23,1,ink)
 if(ruined){
  for(let i=0;i<23;i++){
   const k=8-Math.floor(i*.25)+Math.round(1.5*Math.sin(i*.7))
   r(k,-36+i,i<10?11-k:2,1,ink)
  }
  for(const u of [-15,-12,8,13])r(u,-5,5,4,shadow)
 }
 r(-17,-3,35,3,ink);r(-18,-1,36,1,jade)
 c.restore()
}

const letters={M:'57755',A:'25755',G:'34753',I:'72227',C:'34443',L:'44447',N:'57775',
 T:'72222',E:'74647',R:'65655',X:'55255',P:'65644',S:'34216'}
export function expressPoster(c,x,y){
 const {r,oval,line}=tools(c)
 c.save();c.translate(x,y)
 r(-21,-27,42,54,ink);r(-20,-26,40,52,brick)
 r(-19,-25,38,50,paper);r(-17,-23,34,46,ink)
 for(const [text,v] of [['MAGIC',-21],['LANTERN',-14],['EXPRESS',16]]){
  let u=1-2*text.length
  for(const letter of text){
   for(let j=0;j<5;j++)for(let i=0;i<3;i++){
    if(letters[letter][j]&(4>>i))r(u+i,v+j,1,1,brass)
   }
   u+=4
  }
 }
 r(-16,-7,32,21,jade)
 oval(6,3,9,9,brass)
 for(let i=0;i<5;i++)oval(-3-i*3,-3-i%2,3,2,paper)
 r(-14,1,10,9,ink);r(-15,0,12,2,ink);r(-12,3,5,4,brass)
 r(1,-2,4,8,ink);r(0,-2,6,2,ink)
 r(-5,4,15,6,ink);r(-5,5,13,3,'#da4130')
 line(9,6,15,3,1,paper);line(9,6,15,7,1,paper)
 r(8,5,2,2,paper);r(-16,10,29,2,ink)
 for(const u of [-10,-3,5]){
  oval(u,11,3,3,ink);oval(u,11,2,2,brick);r(u,11,1,1,paper)
 }
 c.restore()
}
