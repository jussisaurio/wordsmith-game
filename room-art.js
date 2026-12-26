// One logical pixel per canvas unit. The caller handles placement and scaling.
const p={
 k:'#201b31',b:'#493047',r:'#953837',R:'#de4b32',o:'#ff8645',
 W:'#fff3c1',Y:'#ffcc65',y:'#d08a3d',a:'#904831',h:'#562d2a',
 s:'#f3965e',S:'#ffd18b',d:'#173a47',t:'#147070',T:'#29a98d',
 g:'#76e5b3',i:'#405069',I:'#8197ac',c:'#c7e2df',w:'#fffbdf',
 shadow:'rgba(24,16,39,.32)'
}
export function paint(ctx,kind,t=0,dir='down',moving=false){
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
 const disc=(x,y,r,c)=>{
  for(let j=-r;j<=r;j++){
   const a=Math.round(Math.sqrt(r*r-j*j))
   box(x-a,y+j,2*a+1,1,c)
  }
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
 if(kind==='hero'){
  const side=dir==='right'||dir==='left',up=dir==='up',walk=moving?Math.floor(t*10)%4:0
  const stride=[0,1,0,-1][walk]
  shadow()
  if(dir==='left'){ctx.translate(32,0);ctx.scale(-1,1)}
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
  if(side){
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
 }else if(kind==='bike'||kind==='frame'){
  box(1,26,30,2,'shadow')
  for(const x of [7,24]){
   for(let a=0;a<8;a++){
    const u=Math.cos(a*Math.PI/4),v=Math.sin(a*Math.PI/4)
    line(x,21,x+Math.round(5*u),21+Math.round(5*v),'I')
   }
   for(let i=0;i<64;i++){
    const u=Math.cos(i*Math.PI/32),v=Math.sin(i*Math.PI/32)
    for(const r of [6,5])dot(x+Math.round(r*u),21+Math.round(r*v),r===6?'k':v<0?'c':'i')
   }
  }
  const tubes=[[7,21,15,22],[7,21,11,14],[10,11,15,22],[11,14,21,13],[15,22,21,13],[20,10,24,21]]
  for(const l of tubes)line(...l,'k',3)
  for(const l of tubes)line(...l,'R')
  box(12,13,8,1,'o');box(8,20,4,1,'o')
  disc(15,22,2,'k');disc(15,22,1,'c')
  line(15,22,17,25,'I');box(16,25,4,1,'k')
  inset(6,9,8,4,'h');box(7,10,6,1,'y')
  box(19,10,3,2,'I');dot(19,10,'w')
  if(kind==='bike'){
   line(20,10,22,6,'k',3);line(20,10,22,6,'c')
   inset(16,4,12,4,'I');box(20,5,5,1,'w')
   box(17,5,3,2,'y');box(25,5,2,2,'y')
   box(24,8,2,2,'k');dot(24,8,'W')
  }
 }else if(kind==='bell'||kind==='doorbell'){
  inset(7,3,18,26,'a');inset(8,4,16,24,'y','h')
  box(9,6,14,20,'a');box(11,6,1,20,'h');box(21,6,1,20,'h')
  for(const x of [9,22])for(const y of [5,26])dot(x,y,'W')
  disc(15,12,8,'k');disc(15,12,7,'y');disc(15,11,6,'r');disc(15,10,5,'R')
  box(12,7,5,1,'o');box(11,8,3,2,'W');disc(15,12,2,'h');disc(15,12,1,'Y')
  line(22,12,20,21,'k',2);line(22,12,20,21,'y')
  disc(23,12,2,'k');disc(23,12,1,'Y')
  inset(11,20,9,7,'y');inset(13,21,5,5,'W');box(14,24,3,1,'o')
 }else{
  shadow()
  if(kind==='barbell'||kind==='bar'){
   inset(1,15,30,5,'I');box(2,16,28,1,'w')
   if(kind==='barbell')for(const x of [3,20]){
    inset(x,11,9,13,'b');inset(x+2,8,5,19,'i')
    box(x+3,10,3,2,'I');box(x+3,12,1,10,'I');box(x+3,24,3,2,'b')
    box(x+3,9,2,1,'c')
   }
  }else if(kind==='handlebar'){
   for(const [color,n] of [['k',5],['I',3],['w',1]]){
    line(7,11,12,18,color,n);line(24,11,19,18,color,n);line(12,18,19,18,color,n)
   }
   for(const x of [1,22]){inset(x,8,9,6,'a');box(x+1,9,7,1,'Y')}
   inset(13,16,6,9,'I');box(14,17,2,6,'c')
  }else if(kind==='doorhandle'||kind==='handle'){
   if(kind==='doorhandle'){
    inset(6,6,10,21,'a');inset(7,7,8,19,'y','h')
    box(10,20,2,4,'k');box(9,20,4,2,'k')
   }
   disc(11,14,5,'k');disc(11,14,4,'y');disc(11,13,3,'Y')
   inset(10,11,18,6,'y');box(11,12,16,2,'Y');box(12,12,11,1,'W')
  }
 }
 ctx.restore()
}
