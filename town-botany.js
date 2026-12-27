// Whole-pixel field finds. Local coordinates, one transparent 32px cell.
export function botany(c,name,t=0){
 const ink='#241b34',leaf='#469441',lime='#bde661',fir='#175045'
 const white='#fffee6',gold='#ffd352',amber='#da7328',salmon='#ff7955'
 const rock='#58637c',slate='#94a4b9',mist='#d3e2e8',bark='#78382e'
 const round=Math.round
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(round(x),round(y),w,h)}
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=round(a*Math.sqrt(1-(i/(b+.15))**2))
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 function rim(x,y,a,b,color){
  oval(x,y,a,b,ink)
  oval(x,y,a-1,b-1,color)
 }
 function line(x,y,X,Y,size,color){
  const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
  for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,color)
 }
 function stem(x,y){
  line(15,26,x-1,y,3,ink)
  line(16,27,x,y,1,lime)
  for(const d of [-1,1]){
   const h=d===1?22:24
   for(let i=0;i<12;i++){
    const a=round(3*Math.sin(i*.29)),u=16+d*i,v=h+2-round(i*.5)
    r(u,v-a-1,1,a*2+3,ink)
    r(u,v-a,1,a*2+1,fir)
    r(u,v-a,1,a+1,leaf)
    r(u,v,1,1,lime)
   }
  }
 }
 function petals(x,y,radius,shadow,face){
  for(const col of [ink,shadow,face])for(let i=0;i<5;i++){
   const angle=i*2*Math.PI/5
   const x0=x+round(radius*Math.sin(angle)),y0=y-round(radius*Math.cos(angle))
   const a=radius-(col===ink?0:col===shadow?1:2)
   oval(x0,y0-(col===face?1:0),a,a,col)
  }
  oval(x,y,3,3,amber)
  oval(x,y-1,2,2,gold)
  r(x-1,y-2,2,1,white)
 }
 function shard(x,y){
  rim(x,y,4,3,rock)
  r(x-2,y-2,4,3,slate);r(x-1,y-2,3,1,mist)
 }
 const x=16+round(Math.sin(t*2))
 c.save()
 switch(name){
 case 'EGGPLANTS':
  for(const [x,y] of [[11,1],[25,5]]){
   // The narrow neck bends out into the weight of the fruit.
   for(let i=0;i<20;i++){
    const u=x-round(4*Math.sin(i*.088)**2),v=y+5+i
    const a=round((4+i*.22)*Math.sqrt(1-((i-10)/10.2)**2))
    r(u-a,v,2*a+1,1,ink)
    if(i===0||i===19)continue
    r(u-a+1,v,2*a-1,1,'#4e286d')
    if(i<17)r(u-a+1,v,2*a-3,1,'#9855bc')
    if(i<15)r(u-a+2,v,a-1,1,'#bc80e0')
    if(i>=6&&i<=12)r(u-a+2,v,i<10?1:2,1,i===10?white:'#ffe0ff')
   }
   line(x-2,y+5,x,y,4,ink)
   line(x-1,y+5,x+1,y+1,2,lime)
   for(let i=-6;i<=6;i++){
    const top=y+4+round(i*i/10),h=[5,4,3,4,3,2,1][Math.abs(i)]
    r(x+i,top,1,h+1,ink)
    if(Math.abs(i)<6)r(x+i,top+1,1,h-1,i<2?lime:leaf)
   }
  }
  break
 case 'TEA FLOWER':
  oval(16,28,8,2,'#24122866')
  stem(x,12)
  petals(x,12,5,'#c7c9df',white)
  for(const [a,b] of [[-4,-2],[3,-3],[4,0],[-2,3],[2,3]])r(x+a,12+b,2,2,gold)
  break
 case 'FIRECRACKER FLOWER':{
  oval(16,28,8,2,'#24122866')
  stem(x,6)
  // Bracts beneath a pair of apricot fans. Seeds arc out of the pods.
  for(let i=0;i<4;i++)rim(x+(i%2?2:-2),19-i*3,3,3,leaf)
  petals(x-3,9,4,'#e63832',salmon)
  petals(x+4,15,4,'#d72f34','#ff934c')
  const u=(t*.9)%1
  for(const d of [-1,1]){
   const a=16+d*(9+5*u),b=16+6*u-10*Math.sin(Math.PI*u)
   if(u<.84){r(a-1,b-1,3,3,bark);r(a,b-1,1,2,gold)}
  }
  break
 }
 case 'FLOWER WATER':
  oval(16,28,10,2,'#24122866')
  rim(16,6,6,4,'#e05997')
  r(13,4,4,2,'#ffbfc3');r(12,9,9,5,ink);r(13,10,7,3,gold);r(14,10,2,3,white)
  rim(16,20,10,9,'#4699c5')
  oval(16,19,9,7,'#adf3ef')
  for(let i=0;i<9;i++){
   const a=round(8*Math.sqrt(1-(i/8.5)**2))
   r(16-a,18+i,a*2+1,1,i===0?white:i<7?'#c378ba':'#7e549c')
  }
  for(const [a,b] of [[0,-3],[-3,-1],[3,-1],[-2,2],[2,2]])oval(16+a,21+b,2,2,'#ffd9d8')
  oval(16,21,2,2,amber);r(15,20,2,2,gold)
  r(9,16,2,5,white);r(11,14,2,2,white);r(22,22,1,2,white)
  break
 case 'ROCK FLOUR':
 case 'WOOD FLOUR':{
  const wood=name==='WOOD FLOUR'
  const [base,mid,top,light]=wood?[bark,amber,'#ffbc5f','#ffe394']:[rock,slate,mist,white]
  oval(16,27,14,3,'#24122866')
  if(wood){
   r(5,10,14,10,ink);r(6,11,12,8,bark);r(6,12,11,2,amber)
   rim(6,15,4,5,top);oval(6,15,2,3,bark);oval(6,15,1,2,mid)
  }else{
   rim(10,15,7,6,rock);r(6,11,7,4,slate);r(7,10,5,2,mist)
   shard(23,16)
  }
  for(let i=0;i<14;i++){
   const w=Math.min(13,2+i)
   r(16-w,13+i,w*2+1,1,ink)
   if(i===0)continue
   r(17-w,13+i,w*2-1,1,base)
   r(17-w,13+i,w+round(w*.6),1,mid)
   r(17-w,13+i,w+1,1,top)
   r(17-w,13+i,2,1,light)
  }
  for(let i=0;i<12;i++){
   const a=(i*17)%24+4,b=(i*7)%6+22
   r(a,b,wood?3:1,1,i%2?base:light)
  }
  if(wood)for(const [a,b] of [[19,9],[7,19],[23,20]]){
   r(a,b,6,5,bark);r(a+1,b+1,4,3,top);r(a+2,b+2,2,1,bark);r(a+4,b+4,3,1,light)
  }
  else shard(25,25)
  break
 }
 case 'WOODCRACKER':{
  // A blue-backed bird with a black mask, perched on a broken branch.
  line(3,27,28,24,4,ink);line(4,27,27,24,2,bark);line(5,27,27,24,1,amber)
  r(12,22,2,5,ink);r(18,21,2,5,ink)
  const bob=round(Math.sin(t*6))
  line(19,18,26,10+bob,4,ink);line(19,19,27,11+bob,2,slate)
  rim(16,17,9,7,'#ef9849');oval(14,17,6,5,'#ffdc89')
  rim(19,15,6,5,'#3b5f8c');oval(19,14,5,3,'#749ec2')
  r(18,14,5,1,mist);r(18,16,3,1,mist)
  rim(11,11+bob,6,6,'#749ec2')
  oval(10,13+bob,4,3,white);r(5,10+bob,12,3,ink)
  r(1,12+bob,6,1,ink);r(3,11+bob,4,1,rock)
  if(t%3<2.8)r(9,10+bob,2,1,white)
  break
 }
 case 'FLYROCK':{
  const y=13+round(2*Math.sin(t*6))
  oval(17,28,7,2,'#24122866')
  for(let i=0;i<3;i++){
   const a=1+round((t*15+i*4)%6)
   line(a,y+4*i,14,y+4*i-6,1,i===1?white:gold)
  }
  rim(20,y,9,8,rock)
  r(15,y-6,10,9,slate);r(13,y-3,6,6,slate)
  r(17,y-7,6,2,mist);r(15,y-5,4,3,mist);r(13,y-3,2,4,mist)
  r(23,y+4,3,1,ink);r(25,y-3,1,3,ink);r(21,y-1,4,1,rock)
  shard(8,y+8)
  break
 }
 default:c.restore();return false
 }
 c.restore()
 return true
}
