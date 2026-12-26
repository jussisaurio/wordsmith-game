// Each sprite fits one transparent 32-pixel cell. All silhouettes use integer runs.
export function sprite(c,kind,t=0,talking=false){
 c.save()
 c.imageSmoothingEnabled=false
 const ink='#27192d',wine='#5b2634',nut='#8c402e',oak='#bc6039',tan='#ec9954',cream='#ffdd98',white='#fff5cc'
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(x,y,a,b,col){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/((b+.18)**2)))
   r(x-k,y+i,2*k+1,1,col)
  }
 }
 function ball(x,y,a,b,color,top){
  oval(x,y,a,b,ink);oval(x,y,a-1,b-1,color)
  if(top)oval(x,y-1,a-2,Math.max(1,b-2),top)
 }
 const shade=(x,y,a,b)=>oval(x,y,a,b,'rgba(22,13,39,.32)')
 function linen(x,y){
  r(x,y,10,13,wine);r(x+1,y+1,8,11,'#cc8d79')
  r(x+1,y+1,8,9,cream);r(x+2,y+2,6,6,white)
  for(const a of [1,7])for(const b of [1,9])r(x+a,y+b,2,1,'#e4ad85')
 }
 function bloom(x,y,color,hi){
  r(x-1,y-3,3,7,ink);r(x-3,y-1,7,3,ink)
  r(x-1,y-2,3,5,color);r(x-2,y-1,5,3,color)
  r(x-1,y-2,2,2,hi);r(x-2,y,1,1,hi);r(x,y,1,2,wine);r(x,y,1,1,'#ffec70')
 }
 switch(kind.toLowerCase().replaceAll(' ','')){
 case 'awake':case 'bear':{
  const up=kind.toLowerCase()==='awake',bounce=Math.round(Math.sin(t*(up&&!talking?14:3)))
  const navy='#193259',blue='#325991',sea='#4b85bd',snow='#fffcdf',silver='#acc9d8',gold='#ffcf50',red='#f34135'
  const y=up?15:19
  shade(16,26,15,3)
  if(up)for(const x of [9,13,22,26]){
   const dy=(x%2===0?1:-1)*bounce
   r(x-3,19,6,9+dy,ink);r(x-2,20,4,7+dy,nut);r(x-3,25+dy,3,2,wine)
  }
  ball(28,y-5,3,3,wine,oak)
  ball(20,y+bounce,10,9,wine,nut)
  // Breton jersey and the square flap of a sailor's collar, seen from above.
  const back=y+bounce
  for(let dy=-8;dy<=7;dy++){
   const end=20+Math.min(7,Math.round(9*Math.sqrt(1-(dy/8.2)**2)))
   const stripe=(dy+8)%4<2
   r(15,back+dy,end-15,1,stripe?snow:blue)
   r(end,back+dy,1,1,ink)
   r(end-1,back+dy,1,1,stripe?silver:navy)
  }
  r(15,back-7,12,11,ink);r(16,back-7,10,10,snow);r(16,back-7,9,9,navy)
  r(16,back-7,8,1,sea)
  // Brass anchor, crossbar and flukes.
  r(21,back-6,1,7,gold);r(20,back-4,3,1,gold)
  r(19,back-2,1,2,gold);r(23,back-2,1,2,gold);r(20,back,3,1,gold)
  r(16,back+3,4,4,wine);r(17,back+3,2,3,red)
  const h=up?15+bounce:18
  for(const x of [4,16]){
   ball(x,h-6,4,4,nut,oak);oval(x,h-6,2,2,wine)
   r(x-1,h-9,3,1,tan)
  }
  ball(9,h,9,8,wine,nut)
  oval(9,h-2,8,5,oak);r(6,h-7,5,1,tan);r(3,h-5,2,1,tan)
  oval(7,h+3,5,3,tan);oval(7,h+2,4,2,cream)
  for(const x of [3,11]){
   if(up&&t%4<3.88){r(x,h-2,2,3,ink);r(x,h-2,1,1,white)}
   else {r(x-1,h-1,3,1,ink);r(x-1,h-2,1,1,ink)}
  }
  r(13,h+1,2,1,'#f77c52')
  r(5,h,4,2,ink);r(6,h+2,2,1,ink);r(6,h,1,1,white)
  r(7,h+3,1,1,wine);r(8,h+4,2,1,wine)
  if(talking&&Math.sin(t*23)>.05){r(6,h+3,4,3,ink);r(7,h+5,2,1,red)}
  // Match the skipper's white crown and dark, brass-trimmed hatband.
  const hat=h-14
  r(13,hat+3,7,2,ink);r(17,hat+2,5,2,navy);r(20,hat+1,3,2,blue)
  oval(9,hat+4,7,4,ink);oval(9,hat+4,6,3,silver);oval(8,hat+3,5,2,snow)
  r(3,hat+6,13,3,ink);r(4,hat+6,11,1,blue);r(4,hat+7,10,1,navy)
  r(4,hat+8,7,1,gold);r(3,hat+9,9,1,ink)
  r(6,hat+4,5,4,navy);r(8,hat+4,1,3,gold);r(7,hat+6,3,1,gold)
  if(!up){
   for(const x of [24,14]){
    ball(x,25,5,3,wine,nut);r(x-2,23,5,1,oak)
    for(let i=0;i<3;i++)r(x-3+i*2,26,1,1,tan)
   }
  }
  break
 }
 case 'bed':case 'waterbed':{
  const water=kind.toLowerCase()!=='bed'
  const [hem,dark,mid,bright,stitch]=water?['#1a3864','#245d91','#279bba','#68ecdf','#c4ffee']:[wine,'#a32a39','#df4542','#fa7750','#ffa05e']
  shade(16,27,15,3)
  const dy=water?Math.round(Math.sin(5*t)):0
  for(const x of [1,28]){
   r(x,5,3,25,ink);r(x+1,6,1,23,oak);r(x,26,3,1,ink)
  }
  r(2,7+dy,28,20,ink);r(3,8+dy,26,16,'#dfad83')
  r(3,8+dy,26,13,cream);r(3,24,26,2,oak)
  r(4,24,24,1,tan)
  for(const y of [5,22]){
   ball(2,y,2,2,nut,tan);r(2,y-1,1,1,cream)
  }
  linen(4,8+dy)
  c.translate(0,dy)
  r(12,6,17,18,hem);r(13,7,16,16,dark);r(13,7,16,13,mid)
  r(14,7,15,2,bright);r(13,20,15,1,hem)
  for(const x of [16,22,28])r(x,8,1,14,dark)
  for(const y of [12,18])r(16,y,12,1,dark)
  for(const x of [19,25])for(const y of [10,15]){
   r(x-1,y,3,1,bright);r(x,y-1,1,3,bright);r(x,y,1,1,stitch)
  }
  r(12,7,3,13,cream);r(12,8,2,10,white);r(12,20,3,3,'#ce8665')
  r(28,9,3,15,ink);r(29,10,1,13,tan)
  for(const y of [8,22]){ball(29,y,2,2,nut,tan);r(29,y-1,1,1,cream)}
  break
 }
 case 'flowerbed':{
  shade(16,24,15,5)
  ball(16,21,15,7,wine,nut)
  for(let i=0;i<24;i++){
   const x=3+(i*11)%26,y=15+(i*7)%10
   oval(x,y,3,3,'#193d35');oval(x,y-1,2,2,'#36834b')
   r(x-1,y-3,2,2,'#87bc48')
  }
  const colors=[['#ed5249','#ffa070'],['#ffb329',white],['#bc68cf','#ffafe1'],['#ffd49e',white]]
  for(const [x,y,i] of [[6,13,1],[13,10,0],[20,12,3],[26,14,2],[9,18,2],[16,16,1],[23,19,0],[5,21,3],[14,22,0],[20,23,3],[27,21,1]]){
   const dx=Math.round(.6*Math.sin(t*2+x))
   r(x-1,y,2,5,'#76ab42');bloom(x+dx,y,...colors[i])
  }
  break
 }
 case 'flower':
  shade(16,26,6,2);r(15,13,3,14,ink);r(16,13,1,13,'#85bd45')
  ball(12,20,4,3,'#225935','#77b635');ball(20,18,4,3,'#225935','#77b635')
  c.translate(16,11);c.scale(2,2);bloom(0,0,'#ff5142','#ffb578');break
 case 'honeycomb':
  shade(16,25,12,3)
  for(const [x,y] of [[9,11],[16,7],[23,11],[9,19],[16,15],[23,19],[16,23]]){
   ball(x,y,4,4,cream,'#f7b02b');oval(x,y,2,2,'#b7611b');r(x-1,y+1,2,1,'#ffd12b')
  }
  break
 case 'honey':
  shade(16,26,10,2);ball(16,18,9,10,nut,'#ee9132');r(9,8,15,6,ink)
  r(10,9,13,4,tan);r(10,9,13,2,cream);r(11,7,11,3,ink);r(12,8,9,2,'#ffcd37')
  r(11,10,4,7,'#ffbd23');r(12,11,1,4,cream);r(19,10,2,4,'#ffce36')
  r(12,18,9,5,cream);r(14,19,5,3,'#b7611b');r(16,19,1,3,ink);break
 case 'comb':
  shade(16,24,12,2);r(4,9,24,6,ink);r(5,10,22,3,tan);r(6,10,20,1,cream)
  for(let x=4;x<27;x+=4){r(x,14,3,9,ink);r(x+1,13,1,9,tan)}
  break
 case 'pillow':c.translate(6,4);c.scale(2,2);linen(0,0);break
 case 'rock':case 'bedrock':{
  shade(16,25,15,3)
  ball(16,19,15,8,'#46516a','#80889a')
  r(9,12,13,3,'#a7b3bf');r(7,14,3,2,'#d3d4c6')
  r(22,16,2,3,'#46516a');r(20,19,3,2,'#46516a')
  if(kind.toLowerCase()!=='rock')linen(4,8)
 }
 }
 c.restore()
}
