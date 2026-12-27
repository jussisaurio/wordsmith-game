const ink='#17152e',steel='#5077a0',ice='#89c7e4',silver='#c3f6ff',white='#fffdeb'
const cream='#ffe8b7',tan='#efaf6c',sun='#ffea5d',gold='#ffa32e',rust='#ac522d'
const wine='#692440',red='#e42c41',pink='#ff8b89',leaf='#288850',lime='#bde661'

export function drawPants(c,style,t=0){
 c.save()
 const round=Math.round
 function r(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(round(x),round(y),w,h)
 }
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const k=round(a*Math.sqrt(1-(i/(b+.15))**2))
   r(x-k,y+i,2*k+1,1,color)
  }
 }
 function ball(x,y,a,b,shade,face){
  oval(x,y,a,b,ink)
  oval(x,y,a-1,b-1,shade)
  oval(x,y-1,a-2,b-2,face)
 }
 function band(x,y,w,h,face,shine){
  r(x,y,w,h,ink)
  r(x+1,y+1,w-2,h-2,face)
  r(x+1,y+1,w-2,1,shine)
 }
 function belt(y,w){
  band(16-w,y,w*2+1,5,'#733832',tan)
  for(const d of [-1,1])r(15+d*(w-3),y,2,5,ink)
  band(13,y,7,6,gold,cream)
  r(15,y+2,3,2,ink)
 }
 const wave=Math.sin(t*5)
 const waist=style==='SPRING'?4+round(3*wave):3
 if(style==='EGG'||style==='SWINE'){
  const pig=style==='SWINE'
  if(pig){
   for(const d of [-1,1]){
    for(let i=0;i<9;i++){
     const x=16+d*(10-round(i*.2)),a=1+round(i*.5)
     r(x-a,i+1,a*2+1,1,ink)
     if(i)r(x-a+1,i+1,a*2-1,1,pink)
    }
   }
   ball(16,13,12,10,pink,'#ffb7ab')
   ball(16,15,6,4,red,pink)
   r(13,14,2,3,ink);r(18,14,2,3,ink)
  }else{
   for(let i=-10;i<=10;i++){
    const a=round((9+i*.16)*Math.sqrt(1-(i/10.2)**2))
    r(16-a,12+i,2*a+1,1,ink)
    if(Math.abs(i)===10)continue
    r(17-a,12+i,2*a-1,1,tan)
    r(17-a,12+i,2*a-3,1,white)
   }
   r(15,15,3,2,ink)
  }
  for(const d of [-1,1]){
   r(15+d*(pig?6:4),pig?8:11,2,Math.cos(3*t)>.98?1:4,ink)
   r(14+d*(pig?9:6),15,4,1,pink)
   const x=16+d*5,y=25+round(d*wave)
   r(x-5,20,11,y-17,ink)
   r(x-4,21,9,y-20,steel)
   r(x-3,22,3,2,ice)
   band(x-5,y,11,5,ice,silver)
  }
  belt(18,10)
 }else{
  if(style!=='GLASS')band(6,waist+2,21,8,style==='PLATE'?steel:'#41416c',ice)
  const spread=['PLATE','SPRING','GLASS','OLIVE','ONION'].includes(style)?7:6
  for(const d of [-1,1]){
   const x=16+spread*d
   switch(style){
   case 'SPRING':
    band(x-6,25,13,5,steel,silver)
    for(let i=3;i>=0;i--){
     const y=waist+7+round(i*(16-waist)/3)
     oval(x,y,6,3,ink);oval(x,y,5,2,steel);oval(x,y,4,1,ink)
     for(let j=-5;j<=5;j++){
      const v=y+round(j*.35)
      r(x+j,v,1,4,ink)
      r(x+j,v+1,1,2,j<0?white:ice)
     }
    }
    break
   case 'GLASS':
    // Paint each row once so the two panes stay translucent at the hips.
    for(let i=0;i<19;i++){
     const a=i<9?5:4+Math.floor((i-9)/4),y=8+i
     const left=i<6&&d===1?16:x-a
     const right=i<6&&d===-1?15:x+a
     r(left,y,right-left+1,1,'#90dfff62')
     if(i>=6||d<0){r(left,y,1,1,ink);r(left+1,y,1,1,silver)}
     if(i>=6||d>0){r(right,y,1,1,ink);r(right-1,y,1,1,ice)}
     if([2,3,4,7].includes(i))r(x+3-i,y,2,1,white)
    }
    band(x-6,26,13,4,ice,white)
    break
   case 'WINE':
    ball(x,28,6,2,ice,white)
    band(x-2,15,5,13,ice,silver);r(x-1,20,1,7,white)
    ball(x,14,6,7,ice,silver)
    band(x-6,7,13,8,ice,silver)
    oval(x,15,5,4,wine)
    for(let j=-5;j<=5;j++){
     const y=12+round(j*wave*.4)
     r(x+j,y,1,16-y,wine);r(x+j,y,1,2,red)
    }
    r(x-4,9,2,6,white);r(x-3,15,1,2,pink)
    break
   case 'ONION':
    r(x-3,26,7,4,tan);r(x-1,26,2,5,rust)
    ball(x,17,8,11,wine,'#c85786')
    for(let i=0;i<17;i++){
     const a=round(Math.sin(i*.19)*4)
     r(x-a-1,9+i,2,1,pink);r(x+a,9+i,1,1,wine)
    }
    r(x-5,14,2,4,cream)
    break
   case 'SPRING ONION':
    for(const slope of [-1,0,1]){
     for(let i=0;i<16;i++){
      const u=x+d*slope*(15-i)*.32
      r(u-2,i+7,5,4,ink);r(u-1,i+7,3,3,i>10?lime:leaf)
      r(u-1,i+7,1,2,i>10?cream:lime)
     }
    }
    r(x-4,28,9,2,tan);r(x,28,1,3,gold)
    ball(x,23,5,6,ice,white)
    break
   case 'OLIVE':
    band(x-5,21,11,8,'#53631f',lime)
    for(let i=0;i<13;i++)r(x-6+i,23-i,2,3,tan)
    ball(x,15,8,9,'#53631f','#adbd37')
    oval(x-2,12,3,3,wine);oval(x-2,11,2,2,red);r(x+2,10,2,2,white)
    break
   case 'ROSE':{
    const u=x+d+round(wave)
    for(let i=0;i<16;i++){
     const a=x+round(Math.sin(i*.37+wave)*2)
     r(a-2,i+9,5,4,ink);r(a-1,i+9,3,3,leaf);r(a-1,i+9,1,2,lime)
    }
    ball(x+3*d,15,5,4,leaf,lime)
    ball(u,24,7,6,wine,red)
    ball(u-1,21,5,4,red,pink);oval(u,22,3,2,wine);r(u-1,21,2,1,pink)
    r(u-5,24,4,2,pink);r(u+3,23,2,3,pink)
    break
   }
   case 'PLATE':
    band(x-5,9,11,21,steel,ice)
    for(const y of [23,19,12,8]){
     band(x-6,y,13,6,steel,silver)
     r(x-4,y+2,3,3,ice);r(x+3,y+2,1,2,gold)
    }
    ball(x,17,6,5,steel,ice);r(x-3,14,4,2,white)
    break
   case 'OMELETTE':
    for(let j=-5;j<=5;j++){
     const y=22+round(Math.cos(j*.8+d)*2)
     r(x+j,8,1,y-7,ink)
     if(Math.abs(j)===5)continue
     r(x+j,8,1,y-8,rust);r(x+j,9,1,y-11,gold);r(x+j,9,1,y-14,sun)
    }
    r(x-3,11,4,1,white);r(x+1,13,2,2,leaf);r(x-2,16,2,1,red)
    r(x-1,21,3,6+round(wave*d*2),gold);r(x-1,21,1,5,sun)
    oval(x,27+round(wave*d*2),2,2,gold)
    break
   }
  }
  belt(waist,11)
 }
 c.restore()
}
