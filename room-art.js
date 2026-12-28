import {pixelSprite} from './pixel-sprite.js'
// One logical pixel per canvas unit. The caller handles placement and scaling.
const p={
 k:'#201b31',b:'#493047',r:'#953837',R:'#de4b32',o:'#ff8645',
 W:'#fff3c1',Y:'#ffcc65',y:'#d08a3d',a:'#904831',h:'#562d2a',
 s:'#f3965e',S:'#ffd18b',d:'#173a47',t:'#147070',T:'#29a98d',
 g:'#76e5b3',i:'#405069',I:'#8197ac',c:'#c7e2df',w:'#fffbdf',
 shadow:'rgba(24,16,39,.32)'
}
export const paint=pixelSprite(paintPixels)
// A tile's bottom edge stays under the boots when changing pose or chapter.
export function paintPlayer(c,x,y,...args){
 c.save()
 c.translate(Math.round(x)-16,Math.round(y)-16)
 paint(c,...args)
 c.restore()
}
function paintPixels(ctx,kind,t=0,dir='down',moving=false){
 ctx.save()
 const box=(x,y,w,h,c)=>{
  ctx.fillStyle=p[c]
  ctx.fillRect(x,y,w,h)
 }
 const dot=(x,y,c)=>box(x,y,1,1,c)
 const line=(x,y,X,Y,c,n=1)=>{
  const l=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
  for(let j=0;j<=l;j++)box(x+Math.round((X-x)*j/l)-Math.floor(n/2),y+Math.round((Y-y)*j/l)-Math.floor(n/2),n,n,c)
 }
 const inset=(x,y,w,h,c,e='k')=>{
  box(x,y,w,h,e)
  box(x+1,y+1,w-2,h-2,c)
 }
 const oval=(x,y,w,h,c)=>{
  box(x+2,y,w-4,h,c);box(x,y+2,w,h-4,c)
  box(x+1,y+1,w-2,h-2,c)
 }
 const shadow=()=>{box(7,28,18,2,'shadow');box(10,30,12,1,'shadow')}
 const striking=kind==='swing'
 if(kind==='hero'||kind==='swordsmith'||striking){
  const side=dir==='right'||dir==='left',up=dir==='up',walk=moving?Math.floor(t*10)%4:0
  const stride=[0,1,0,-1][walk]
  shadow()
  if(dir==='left'){ctx.translate(32,0);ctx.scale(-1,1)}
  // The hilt peeks over the shoulder. Only the rear view crosses the coat.
  function sword(){
   ctx.save()
   if(!up&&stride)ctx.translate(0,-1)
   if(up){ctx.translate(32,0);ctx.scale(-1,1)}
   const x=side?4:2,y=side?6:9,u=side?5:up?8:6,v=side?13:14
   const tip=side?6:29,end=side?28:29
   line(x,y,u,v,'k',4);line(x,y,u,v,'r',2)
   line(u,v,tip,end,'k',5);line(u,v,tip,end,'i',3)
   line(u,v-1,tip,end-1,'c')
   line(tip-(side?0:2),end-2,tip,end,'Y',3)
   dot(tip,end-1,'w')
   const rise=side?0:3
   line(u-4,v+rise,u+4,v-rise,'k',4)
   line(u-4,v+rise,u+4,v-rise,'Y',2)
   inset(u-2,v-2,5,5,'y');box(u-1,v-1,2,2,'W')
   inset(x-2,y-2,5,5,'Y');dot(x+1,y+1,'y')
   if(t%2.5<.2){
    box(x-3,y-1,5,1,'w');box(x-1,y-3,1,5,'w')
   }else dot(x-1,y-1,'w')
   ctx.restore()
  }
  if(kind==='swordsmith'&&!up)sword()
  // Boots, cuffs and trousers
  for(const sign of [-1,1]){
   const x=side?13+sign*(1+3*stride):13+sign*3
   const y=24-(sign*stride>0?2:0)
   inset(x,22,6,y+5-22,'i')
   inset(x+(side?1:0),y+1,6,5,'a')
   box(x+(side?2:1),y+2,3,1,'y')
  }
  ctx.translate(0,stride?-1:0)
  oval(9,15,14,10,'k');oval(10,16,12,8,'t')
  box(11,17,8,4,'T');box(11,22,10,1,'d')
  if(!side)for(const sign of [-1,1]){
   if(striking&&sign===(up?1:-1))continue
   const x=sign<0?6:20,y=17+stride*sign
   inset(x+1,y+3,4,5,'s')
   box(x+2,y+4,2,2,'S')
   inset(x,y,6,6,'t');box(x+1,y+1,3,2,'T')
   box(x+1,y+4,4,1,'g')
  }
  // Red kerchief, brass buckles and a leather dispatch pouch
  box(11,16,10,3,'r');box(12,17,8,1,'o')
  line(up?11:20,17,up?20:11,23,'h',3)
  line(up?11:20,17,up?20:11,23,'y')
  const bag=up?13:7
  inset(bag,20,10,7,'a');box(bag+1,21,8,2,'y')
  box(bag+1,23,8,1,'h');box(bag+4,22,2,3,'Y')
  if(side&&!striking){
   inset(15-stride,20,5,6,'s');box(16-stride,22,3,2,'S')
   inset(13,17,7,6,'t');box(14,18,4,2,'T');box(14,21,5,1,'g')
  }
  oval(7,6,18,12,'k');oval(8,7,16,10,'h')
  if(!up){
   const f=side?15:10
   oval(f,8,side?10:12,10,'k');oval(f+1,9,side?8:10,8,'s')
   box(f+1,10,side?8:10,5,'S')
   box(f+2,15,side?5:6,1,'S')
   for(const x of (side?[21]:[12,18])){
    box(x,11,2,3,'k');dot(x,11,'W')
   }
   box(f+1,14,2,1,'o');box(side?22:15,15,2,1,'h')
   if(side){box(24,13,2,2,'k');dot(24,13,'S')}
   const ear=side?13:8
   box(ear,12,3,3,'s');box(ear,12,2,2,'S')
   box(f,9,2,3,'h');box(f+2,9,2,2,'a');dot(f+4,10,'h')
  }else{
   box(9,11,14,3,'a');box(12,13,3,3,'h')
   for(let i=10;i<23;i+=4)box(i,15,2,2,'a')
  }
  // Rust cap and cream envelope badge
  oval(7,2,18,9,'k');oval(8,3,16,7,'r')
  oval(9,3,14,6,'R');box(11,3,8,1,'o');box(9,5,3,1,'o')
  box(15,1,3,2,'k');box(15,2,2,1,'Y')
  if(up){
   inset(12,7,8,4,'h');box(13,9,6,1,'y')
  }else{
   const x=side?17:9
   box(x,8,13,3,'k');box(x+1,8,11,1,'o');box(x+2,9,10,1,'R')
   const e=side?19:13
   box(e,4,6,4,'a');box(e+1,4,4,3,'W')
   box(e+2,5,2,1,'y')
  }
  if(kind==='swordsmith'&&up)sword()
 }else if(kind==='bar'){
  shadow()
  inset(1,15,30,5,'I');box(2,16,28,1,'w')
 }
 ctx.restore()
}
