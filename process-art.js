import {sites} from './town-map.js'
// The weighted idler takes up the slack in the lower belt run.
const ink='#20192f',oak='#673336',copper='#ac5835',apricot='#e99246',
 gold='#ffd06a',cream='#fff0b0',white='#fffee2',iron='#49526a',steel='#8bafbb',silver='#daede1'

export function millArt(c,s,t){
 const {angle,speed,progress,shaft,latched,tension}=s.mill
 const full=!!s.bin.amount
 const turning=Math.abs(speed)>.01
 const grinding=latched&&turning&&progress<1
 const r=(x,y,w,h,color)=>{
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function box(x,y,w,h,top,face,edge=ink){
  r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,face);r(x+1,y+1,w-2,1,top)
 }
 function line(x,y,X,Y,color,w=1){
  const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
  const d=Math.floor(w/2)
  for(let i=0;i<=Math.ceil(n);i++){
   const k=Math.min(i/n,1)
   r(x+k*(X-x)-d,y+k*(Y-y)-d,w,w,color)
  }
 }
 function disc(x,y,d,color){
  for(let i=-d;i<=d;i++){
   const h=Math.round(Math.sqrt(d*d-i*i))
   r(x-h,y+i,2*h+1,1,color)
  }
 }
 function ring(x,y,radius,thickness,color){
  const inside=radius-thickness
  for(let dy=-radius;dy<=radius;dy++){
   const edge=Math.round(Math.sqrt(radius*radius-dy*dy))
   if(Math.abs(dy)>inside)r(x-edge,y+dy,edge*2+1,1,color)
   else{
    const hole=Math.round(Math.sqrt(inside*inside-dy*dy))
    r(x-edge,y+dy,edge-hole,1,color)
    r(x+hole+1,y+dy,edge-hole,1,color)
   }
  }
 }
 function gear(x,y,d,n,a){
  for(let i=0;i<n;i++){
   const theta=a+i*2*Math.PI/n
   const u=x+d*Math.cos(theta),v=y+d*Math.sin(theta)
   r(u-1,v-1,3,3,apricot);r(u-1,v-1,3,1,gold)
  }
  disc(x,y,d-1,copper);disc(x,y,d-2,gold);disc(x,y,d-3,ink)
  for(let i=0;i<n;i+=2){
   const b=a+i*2*Math.PI/n
   line(x,y,x+(d-3)*Math.cos(b),y+(d-3)*Math.sin(b),apricot,2)
  }
  disc(x,y,3,copper);disc(x,y,2,gold);r(x-1,y,2,1,ink)
 }
 c.save()
 // Belt housing is behind the wheel, with a moving seam on each exposed run.
 if(!s.drive){
  // The slack belt stays on the driven pulley until a drive seats.
  for(const [color,width] of [[ink,5],[oak,3],[apricot,1]]){
   line(237,60,220,89,color,width)
   line(220,89,224,94,color,width)
   line(224,94,231,94,color,width)
   line(231,94,254,62,color,width)
  }
 }
 if(s.drive){
  const sag=Math.round(23*(1-tension))
  for(const offset of [-4,4]){
   const y=70+offset+(offset>0?sag:0)
   for(const [color,width] of [[ink,4],[oak,2]]){
    line(176,80+offset,211,y,color,width)
    line(211,y,246,60+offset,color,width)
   }
   for(let i=0;i<5;i++){
    const k=(i+(offset*shaft*.08%1+1)%1)/5
    const drop=offset>0?sag*(1-Math.abs(2*k-1)):0
    r(176+k*70,80+offset-k*20+drop,2,1,apricot)
   }
  }
  const cy=69+sag
  disc(211,cy,5,ink);disc(211,cy,4,iron);disc(211,cy,2,gold)
  const a=shaft*2
  r(210+3*Math.cos(a),cy-1+3*Math.sin(a),2,2,silver)
 }
 r(233,45,44,30,ink)
 gear(246,60,12,12,shaft)
 gear(266,58,8,8,Math.PI/8-shaft*1.5)
 disc(246,60,4,iron);disc(246,60,2,steel);r(245,59,2,1,white)

 // Layered timber spokes, thick iron flywheel or scoop-ended water paddles.
 const wet=s.drive==='WATERWHEEL',metal=s.drive==='FLYWHEEL'
 if(s.drive){
  const x=176,y=80
  const d=wet?18:metal?19:17
  const rim=metal?steel:apricot,shade=metal?iron:oak,shine=metal?silver:gold
  const n=wet?10:metal?6:8
  if(wet)for(let i=0;i<n;i++){
   const a=angle+2*Math.PI*i/n,dx=Math.cos(a),dy=Math.sin(a)
   const u=x+21*dx,v=y+21*dy
   line(u-4*dy,v+4*dx,u+4*dy,v-4*dx,ink,6)
   line(u-4*dy,v+4*dx,u+4*dy,v-4*dx,copper,4)
   line(u-3*dy+dx,v+3*dx+dy,u+3*dy+dx,v-3*dx+dy,gold)
   if(dy>.2||dx<-.4)line(u-3*dy+2*dx,v+3*dx+2*dy,u+2*dx,v+2*dy,'#7fe3ec',2)
  }
  for(let i=0;i<n;i++){
   const a=angle+2*Math.PI*i/n,xx=x+(d-1)*Math.cos(a),yy=y+(d-1)*Math.sin(a)
   line(x,y,xx,yy,ink,5);line(x,y,xx,yy,shade,3)
   line(x,y-1,xx,yy-1,rim,1)
  }
  const thick=metal?7:5
  ring(x,y,d,thick,ink);ring(x,y,d-1,thick-2,shade);ring(x,y,d-2,metal?2:1,rim)
  for(let i=0;i<n;i++){
   const a=angle+2*Math.PI*i/n
   r(x+(d-2)*Math.cos(a)-1,y+(d-2)*Math.sin(a)-1,2,2,shine)
  }
  disc(x,y,6,ink);disc(x,y,5,copper);disc(x,y-1,4,gold)
  if(!wet){
   // A cream shaft and a vermilion grip make both manual drives legible.
   const u=x+11*Math.cos(angle-.65),v=y+11*Math.sin(angle-.65)
   line(x,y,u,v,ink,6);line(x,y,u,v,steel,4);line(x,y-1,u,v-1,white,2)
   disc(u,v,5,ink);disc(u,v,4,'#a82835');disc(u,v-1,3,'#ff5534')
   r(u-2,v-3,3,2,white)
  }else if(turning){
   for(let i=0;i<13;i++){
    const a=(t*2+i*.29)%1,u=x+((i%2)?1:-1)*(12+a*(6+i%4))
    const v=y+16+3*a*a-Math.sin(a*Math.PI)*(5+i%6)
    r(u,v,2,2,'#62b1d0');r(u,v,2,1,'#bdf9ef')
   }
  }
  disc(176,80,3,iron);disc(176,80,2,silver);r(175,80,3,1,iron)
 }

 // Glass grain feed above the grindstones. Kernels migrate inward with the shaft.
 box(231,13,35,22,apricot,oak)
 r(234,15,29,17,'#302335')
 for(let j=0;j<7;j++){
  const w=30-j*4
  r(248-w/2,34+j,w,1,ink)
  r(249-w/2,34+j,w-2,1,copper)
 }
 box(243,39,11,8,gold,iron)
 const grain=Math.round(Math.max(0,1-progress)*14)
 for(let j=0;j<grain;j++){
  const dx=Math.max(0,6-grain+j)
  r(235+dx,31-j,27-2*dx,1,'#bd682b')
 }
 for(let i=0;i<grain*5;i++){
  const a=i*13%27-13
  const height=Math.max(1,grain-Math.floor(Math.abs(a)/3))
  const offset=(Math.abs(shaft)*1.5+i*7)%height
  r(248+a,31-Math.floor(offset),2,1,i%3?gold:apricot)
 }
 r(235,16,2,14,'#fff6b965');r(239,16,1,8,'#fff6b947')
 box(229,10,39,6,gold,copper)
 // Grain is milled continuously into a single loose mound in the trough.
 box(275,50,16,9,apricot,iron)
 box(286,39,36,24,gold,copper)
 box(289,41,30,20,steel,'#382f42')
 r(291,43,2,16,'#edfaff48')
 box(298,61,13,7,gold,oak);r(301,66,7,2,ink)
 box(286,72,37,21,apricot,oak)
 r(288,74,33,12,'#382338')
 const backedUp=full&&s.objects.mill[sites.mill.chute]
 const mound=progress<1?progress:Number(full)
 if(mound){
  for(let i=-16;i<=16;i++){
   const h=Math.round((15-Math.abs(i)*.53+Math.cos(i*.5))*mound)
   if(!h)continue
   r(304+i,(backedUp?59:85)-h,1,h,cream)
   r(304+i,(backedUp?59:85)-h,1,Math.min(h,3),white)
  }
 }
 box(285,85,39,7,gold,copper)
 for(const x of [288,319])r(x,87,2,3,oak)
 if(grinding){
  for(let i=0;i<11;i++){
   const k=(i*.39+t*2.7)%1
   const x=304+Math.sin(i*18)*(2+k*5)
   r(x,68+k*(16-13*progress),1,2,i%3?cream:white)
   r(295+i*2,43+(i*3+t*18)%16,1,1,white)
  }
 }
 c.restore()
}
