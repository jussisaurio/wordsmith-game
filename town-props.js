// Local integer pixels. The caller owns the background, placement and scale.
export function prop(c,word,t=0){
 c.save()
 const ink='#241a30',wine='#612c39',bark='#89412c',oak='#c06b39',tan='#f09d53',gold='#ffd164',cream='#ffe4a3',white='#fffbda'
 const red='#e34428',orange='#ff7729',steel='#53617a',blue='#389ed1',sky='#88e3ed'
 function r(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
 }
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-(i/(b+.18))**2))
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 function ball(x,y,a,b,color,hi){
  oval(x,y,a,b,ink)
  oval(x,y,a-1,b-1,color)
  if(hi)oval(x,y-1,a-2,Math.max(1,b-2),hi)
 }
 function line(x,y,X,Y,size,color){
  const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
  for(let i=0;i<=n;i++)r(Math.round(x+(X-x)*i/n)-Math.floor(size/2),Math.round(y+(Y-y)*i/n)-Math.floor(size/2),size,size,color)
 }
 const shade=(x,w)=>oval(x,28,w,2,'rgba(22,12,35,.30)')
 function flame(x,y,w,h,phase){
  for(let j=0;j<h;j++){
   const v=j/h
   const center=x+Math.round(v*2*Math.sin(t*9+phase+v*5))
   const a=Math.round(w*(1-v)*Math.min(1,.6+j*.4))
   for(const [k,col] of [red,orange,gold,white].entries()){
    const width=a-k
    if(width>=0)r(center-width,y-j,2*width+1,1,col)
   }
  }
 }
 function wheel(x,y,radius,phase,metal=false,paddles=false){
  const point=(angle,d)=>[x+Math.round(Math.cos(angle)*d),y+Math.round(Math.sin(angle)*d)]
  const spokes=Array.from({length:metal?6:8},(_,i)=>phase+i*Math.PI/(metal?3:4))
  for(const a of spokes){
   if(paddles){
    const [u,v]=point(a,radius+1)
    r(u-2,v-2,5,5,ink);r(u-1,v-1,3,3,oak);r(u-1,v-1,3,1,gold)
   }
   line(x,y,...point(a,radius-1),3,ink)
   line(x,y,...point(a,radius-1),1,metal?gold:tan)
  }
  // Hollow rim, so the floor and spokes show between the slats.
  for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
   const d=radius-Math.round(Math.hypot(i,j))
   if(d<0||d>(metal?5:3))continue
   const lit=i+j<-3
   const band=metal?[ink,lit?white:tan,lit?gold:oak,lit?tan:bark,cream,ink]:[ink,lit?tan:bark,lit?oak:wine,ink]
   r(x+i,y+j,1,1,band[d])
  }
  for(const a of spokes){
   const [u,v]=point(a,radius-2)
   r(u,v,1,2,ink);r(u,v,1,1,cream)
  }
  ball(x,y,metal?5:3,metal?5:3,bark,gold)
  r(x-1,y-1,3,3,ink);r(x-1,y-1,2,1,cream)
 }
 function log(x,y){
  line(x,y,x+12,y-5,8,ink)
  line(x,y,x+12,y-5,6,bark)
  line(x,y-2,x+12,y-7,1,tan)
  line(x+6,y-2,x+11,y-4,1,wine)
  ball(x,y,4,4,oak,cream)
  r(x-2,y-1,3,3,tan);r(x,y,1,2,bark)
 }
 switch(word){
 case 'BARROW':{
  const rose='#d65d72',blush='#ff9b98',peach='#ffc0ab',light='#ffe0b9'
  const sniff=t%2.9,blink=t%3.8
  oval(16,27,12,2,'#24133355')
  // Four little trotters stay on the ground as the pig breathes.
  for(const [x,y] of [[6,22],[17,21],[12,23],[22,22]]){
   r(x,y,5,6,ink);r(x+1,y,3,4,rose);r(x+1,y+1,2,3,blush)
   r(x+1,y+4,2,1,wine)
  }
  c.translate(0,Math.sin(t*3)>.55?-1:0)
  const twitch=Math.round(Math.sin(t*7))
  const curl=[[25,15],[30,12+twitch],[30,9+twitch],[27,9+twitch],[27,12+twitch],[30,14+twitch]]
  for(const width of [3,1])for(let i=1;i<curl.length;i++)
   line(...curl[i-1],...curl[i],width,width===3?ink:blush)
  ball(18,17,10,9,rose,blush)
  oval(19,14,7,5,peach);r(20,10,4,1,light)
  oval(22,20,2,1,rose);r(25,18,1,1,rose)
  oval(11,16,10,9,ink);oval(11,16,9,8,rose);oval(11,15,9,7,peach)
  for(const d of [-1,1]){
   c.save();c.translate(11,0);c.scale(d,1)
   // Pink triangular ears with a folded dark inside.
   for(let i=0;i<8;i++){
    const u=7-Math.floor(i/2),w=Math.min(i+3,11-u)
    r(u,5+i,w,1,ink)
    if(i>0&&i<7)r(u+1,5+i,w-2,1,i<3?blush:rose)
   }
   r(8,7,1,3,peach);r(6,10,2,1,wine);r(4,11,6,2,peach)
   c.restore()
  }
  r(8,9,5,1,light);r(6,10,3,1,light)
  for(const x of [5,15]){
   if(blink>3.64)r(x-1,14,4,1,ink)
   else{r(x,13,2,3,ink);r(x-1,14,3,1,ink);r(x,13,1,1,white)}
   r(x<10?3:15,17,3,2,blush);r(x<10?4:16,18,2,1,rose)
  }
  const y=19+Number(sniff>.45&&sniff<1.1&&Math.sin(sniff*20)>0)
  oval(10,y,5,3,wine);oval(10,y,4,2,rose);oval(10,y-1,4,1,blush)
  r(8,y-2,4,1,light);r(8,y-1,1,3,wine);r(12,y-1,1,3,wine)
  break
 }
 case 'WHEELBARROW':{
  shade(15,14)
  line(20,18,22,28,3,ink)
  line(20,18,22,28,1,tan)
  line(6,23,29,13,4,ink)
  line(6,23,29,13,2,oak)
  r(26,12,5,2,tan)
  for(let j=0;j<10;j++){
   const x=2+Math.floor(j*.65),w=22-j
   r(x,10+j,w,1,ink)
   if(j<9)r(x+1,10+j,w-2,1,j<6?red:wine)
  }
  r(1,6,24,6,ink);r(2,7,22,1,tan);r(2,8,22,2,orange);r(3,10,20,1,red)
  r(6,12,10,1,orange);r(9,15,2,1,cream);r(18,15,2,1,cream)
  ball(7,24,5,5,steel);ball(7,24,3,3,bark,gold);r(7,24,1,1,ink)
  break
 }
 case 'WHEEL':
 case 'FLYWHEEL':
 case 'WATERWHEEL':
 case 'FIRE-WHEEL':{
  shade(16,12)
  const wet=word==='WATERWHEEL',hot=word==='FIRE-WHEEL',metal=word==='FLYWHEEL'
  if(hot)for(let i=0;i<5;i++)flame(6+i*5,16,4,10+Math.round(4*Math.sin(i*3+t*7)),i)
  wheel(16,hot?19:16,wet||hot?11:13,metal?t*4:wet?t*.75:hot?t*1.25:0,metal,wet)
  if(wet)for(let i=0;i<7;i++){
   const x=3+i*4,y=27+Math.round(2*Math.sin(i+t*6))
   r(x,y,4,2,blue);r(x,y,2,1,sky)
  }
  break
 }
 case 'WATER':
  oval(16,26,13,3,'#2675ae');oval(16,25,11,2,sky);oval(16,25,7,1,blue)
  ball(16,17,8,8,blue,sky)
  for(let i=0;i<12;i++){
   const a=Math.floor(i*.58)
   r(16-a,i+3,2*a+1,1,ink)
   if(a)r(17-a,i+3,a*2-1,1,sky)
  }
  r(12,13,2,5,white);r(14,11,1,2,white)
  for(const x of [5,27])oval(x,19+Math.round(2*Math.sin(x+t*5)),1,2,sky)
  break
 case 'ROCK':
  shade(16,13)
  for(let i=0;i<20;i++){
   const x=Math.max(3,13-i,3+(i-17)*2),end=Math.min(28,20+i,28-(i-17)*2)
   r(x,8+i,end-x+1,1,ink)
   if(i>0&&i<19){
    r(x+1,8+i,end-x-1,1,steel)
    const edge=Math.max(x+1,Math.min(end-1,21-Math.floor(i*.42)))
    r(x+1,8+i,edge-x,1,i<6?'#c1d5cd':'#8c9fb4')
   }
  }
  r(11,12,6,1,white);r(8,19,3,2,steel);r(23,21,3,3,'#384054')
  break
 case 'WOOD':shade(15,11);log(9,20);break
 case 'FIREWOOD':shade(15,14);log(6,24);log(15,25);log(10,17);break
 case 'FIRE':
  oval(16,27,11,2,'rgba(240,82,28,.42)')
  for(const i of [0,2,1])flame(9+7*i,27,6,i===1?22+Math.round(3*Math.sin(t*7)):12+Math.round(4*Math.sin(t*8+i)),i)
  for(let i=0;i<6;i++)r(5+(i*9)%23,21-Math.floor((t*14+7*i)%20),1,2,i%2?gold:orange)
  break
 case 'HIVE':
  r(14,1,4,6,ink);r(15,1,2,6,oak)
  for(let i=0;i<5;i++){
   const a=[6,9,11,12,10][i],y=8+4*i
   ball(16,y,a,4,bark,i%2?tan:gold)
   r(16-a+3,y-2,4,1,cream)
  }
  ball(16,22,4,4,wine);oval(16,23,3,3,ink)
  r(9,26,2,4,gold);r(21,26,2,2,gold)
  break
 case 'FLY':
 case 'BAR FLY':
 case 'FIREFLY':
 case 'BUTTERFLY':{
  const drunk=word==='BAR FLY',butter=word==='BUTTERFLY',glow=word==='FIREFLY'
  const x=drunk?11:16,y=17+Math.round(Math.sin(t*5))
  const flap=Math.round(Math.sin(t*(butter?7:19))*2)
  if(butter){
   for(const d of [-1,1]){
    ball(x+d*6,y+4,5,6,wine,orange)
    ball(x+d*8,y-5,5+flap,9,red,orange)
    r(x+d*8-1,y-9,3,5,gold);r(x+d*6,y+4,2,2,cream)
    line(x,y-4,x+d*4,y-10,1,ink)
   }
   oval(x,y,2,7,ink);r(x,y-3,1,7,tan)
  }else{
   if(glow)oval(x-5,y+4,10,9,'rgba(255,235,65,.35)')
   for(const d of [-1,1]){
    line(x,y+3,x+d*6,y+9,1,ink)
    ball(x+d*5,y-6,4,5+flap,'#619faa','#bef9ed')
    r(x+d*5-1,y-9,2,2,white)
   }
   ball(x-2,y+2,7,5,glow?orange:steel,glow?gold:'#315470')
   if(glow)oval(x-5,y+2,3,2,white)
   ball(x+5,y,4,4,wine,red);r(x+5,y-2,2,2,white)
   if(drunk){
    r(18,15,12,1,ink);r(27,16,3,6,ink);r(19,22,10,1,ink)
    r(17,12,10,15,ink);r(18,13,8,12,orange);r(19,14,3,10,gold)
    for(const i of [18,22,25])oval(i,12,2,2,white)
    r(18,14,2,3,cream);r(21,3,1,3,white);r(23,4,1,2,white)
   }
  }
  break
 }
 }
 c.restore()
}
