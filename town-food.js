// Loose tea and its vessel loads share the same rolled leaves. The rim
// controls how wide a heap to draw, without scaling down a second sprite.
export function teaLeaves(c,x,y,width){
 const ink='#302130',shade='#4b3924',olive='#738533',sage='#bdd857',straw='#efca6b'
 const r=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)}
 const depth=Math.round(width*.24)
 for(let row=-depth;row<=depth;row++){
  const half=Math.round(width*Math.sqrt(1-(row/(depth+.15))**2))
  r(x-half,y+row,half*2+1,1,ink)
  if(row!==depth)r(x-half+1,y+row,half*2-1,1,shade)
 }
 // Opposing curled tips with an occasional pale stalk between them.
 function leaf(a,b,d,size,col){
  for(let i=0;i<size;i++){
   const h=Math.min(3,Math.round(Math.sin(Math.PI*i/(size-1))*size*.28))
   const u=a+d*i,v=b-Math.floor(i*.65)
   r(u,v-h,1,2*h+1,ink)
   if(h)r(u,v-h+1,1,2*h-1,col)
   if(h>1)r(u,v+1,1,h-1,olive)
   if(h>2)r(u,v-1,1,1,straw)
  }
 }
 const long=Math.round(width*.95),short=Math.round(width*.68)
 leaf(x+1,y-depth,-1,long,sage)
 leaf(x-1,y-depth,1,long,olive)
 leaf(x+2,y-1,1,short,straw)
 leaf(x-2,y+1,-1,short,olive)
 leaf(x-1,y+1,1,short,sage)
 r(x-width+1,y,2,1,straw)
 r(x+width-3,y-1,2,1,sage)
 r(x-1,y+depth-1,2,1,olive)
}

// Transparent 32 px pantry sprites. Keep all geometry on whole pixels.
export function food(c,word,t=0){
 c.save()
 const ink='#281b32',plum='#7f3150',red='#d6314a',pink='#fc7890',blush='#ffc1bc'
 const white='#fffdeb',cream='#ffe8b7',tan='#efaf6c',oak='#b7562e',nut='#743132'
 const sun='#ffea5d',gold='#ffa32e',blue='#6daac6',navy='#3b577c',ice='#bee8ed'
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function o(x,y,a,b,col){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/(b+.2)**2))
   r(x-k,y+i,k*2+1,1,col)
  }
 }
 function ball(x,y,a,b,col,top){
  o(x,y,a,b,ink);o(x,y,a-1,b-1,col)
  if(top)o(x,y-1,a-2,b-2,top)
 }
 function plate(y=24){
  ball(16,y,14,4,navy,ice)
  o(16,y-1,11,2,white);r(7,y+2,8,1,blue)
 }
 function cherry(x,y){
  r(x,y-4,1,3,nut);r(x+1,y-5,2,1,nut)
  ball(x,y,3,3,plum,red);r(x-1,y-1,1,1,white)
 }
 function pat(x,y){
  r(x,y,10,5,nut);r(x+1,y+1,8,3,gold);r(x+1,y,8,3,sun);r(x+1,y,6,1,white)
 }
 function layer(y,a,frost,shadow){
  o(16,y+5,a,3,ink)
  r(16-a,y,a*2+1,6,ink)
  o(16,y+5,a-1,2,shadow)
  r(17-a,y,a*2-1,6,shadow)
  r(18-a,y,2*a-5,6,frost)
  o(16,y,a,3,ink);o(16,y,a-1,2,cream)
  for(let x=18-a;x<=15+a;x+=4){
   const b=y+(Math.abs(x-16)>a-4?1:2)
   r(x-1,b,3,2,white);r(x,b+2,1,1,cream)
  }
  r(18-a,y+4,2,1,white)
 }
 const name=word.toUpperCase().replaceAll(' ','')
 switch(name){
 case 'CAKE':
  plate(27)
  layer(19,13,pink,plum)
  layer(13,10,blush,red)
  layer(7,6,pink,plum)
  for(const [x,y] of [[7,19],[24,18],[21,12],[12,11],[16,23]]){
   r(x-2,y-1,5,3,red);r(x-1,y-2,3,5,red);r(x-1,y-1,2,2,sun)
  }
  r(13,1,2,3,plum);r(16,1,2,3,plum);r(12,2,7,2,red);r(13,4,5,1,red);r(14,5,3,1,red);r(15,6,1,1,red);r(13,2,1,1,white)
  break
 case 'CUPCAKE':
  for(let i=0;i<10;i++){
   const a=10-Math.floor(i/3)
   r(16-a,18+i,a*2+1,1,ink)
   if(i<9)for(let j=1;j<2*a;j++)r(16-a+j,18+i,1,1,[navy,blue,ice][j%3])
  }
  for(const [x,y,a] of [[16,16,11],[15,12,8],[17,9,5]]){
   ball(x,y,a,4,plum,pink);o(x-1,y-1,a-3,2,blush);r(x-a+2,y,4,1,white)
  }
  ball(15,4,3,3,red,pink);r(20,15,2,1,sun);r(12,10,1,2,red);r(15,17,1,1,red)
  break
 case 'CHEESECAKE':case 'CHEESE':case 'BUTTER':{
  if(name!=='CHEESE')plate()
  const butter=name==='BUTTER',cake=name==='CHEESECAKE'
  for(let i=0;i<22;i++){
   const x=i+5,y=butter?14:18-Math.floor(i/3)
   const top=butter?9:17-Math.floor(i*.55)
   r(x,top,1,25-top,ink)
   if(i===0||i===21)continue
   r(x,y,1,24-y,cake?oak:gold)
   r(x,y,1,(cake?21:23)-y,butter?'#ffcd45':cake?cream:'#ffad21')
   r(x,top+1,1,y-top,cake?white:sun)
   if(i<15)r(x,y,1,1,cream)
  }
  if(butter){r(7,10,16,1,white);r(22,15,3,8,gold);r(7,16,1,6,cream)}
  else if(cake)cherry(20,10)
  else for(const [x,y,a] of [[9,20,1],[17,18,2],[23,21,1],[21,11,2]]){
   o(x,y+1,a,1,sun);o(x,y,a,1,oak)
  }
  break
 }
 case 'HONEYCAKE':case 'TEACAKE':case 'PANCAKE':case 'BUTTERMILKPANCAKE':{
  plate(25)
  if(name==='TEACAKE'){
   ball(16,19,12,7,oak,tan);o(15,15,8,3,cream)
   for(const [x,y] of [[8,18],[13,15],[22,16],[19,20],[12,21],[16,12]])r(x,y,2,2,nut)
  }else if(name==='HONEYCAKE'){
   layer(16,12,tan,oak);layer(10,12,gold,oak)
   o(16,10,9,2,gold);r(10,10,2,7,gold);r(18,10,2,5,gold)
   for(const x of [8,14,20]){o(x,9,3,2,nut);o(x,9,2,1,sun)}
  }else{
   const stack=name==='BUTTERMILKPANCAKE'
   const top=stack?10:17
   for(let y=22;y>=top;y-=4){
    ball(16,y,12,4,nut,tan)
    o(15,y-1,10,2,gold);r(9,y+1,8,1,cream)
   }
   o(16,top-1,7,2,oak);r(9,top,2,5,oak);r(19,top,3,8,oak)
   r(20,top+1,1,4,gold);pat(12,top-4)
  }
  break
 }
 case 'MILK':case 'BUTTERMILK':{
  const buttery=name==='BUTTERMILK',rim=buttery?oak:navy
  for(let y=6;y<29;y++){
   const a=Math.min(8,4+Math.max(0,y-10))
   r(16-a,y,a*2+1,1,ink)
   if(y===28)break
   r(17-a,y,a*2-1,1,buttery?tan:blue)
   r(18-a,y,a*2-4,1,buttery?cream:white)
  }
  r(10,3,13,5,ink);r(11,4,11,3,rim);r(12,4,8,1,buttery?gold:ice)
  r(9,16,15,8,rim);r(10,17,13,6,buttery?gold:blue)
  o(16,20,3,2,white);r(15,17,2,2,white);r(10,12,2,6,white)
  break
 }
 case 'SUGAR':case 'FLOUR':{
  const flour=name==='FLOUR',stripe=flour?oak:blue
  for(let y=4;y<29;y++){
   const a=Math.min(11,5+Math.floor(Math.abs(9-y)*.8))
   r(16-a,y,2*a+1,1,ink)
   if(y===4||y===28)continue
   r(17-a,y,2*a-1,1,flour?tan:blue);r(18-a,y,2*a-5,1,flour?white:ice)
   r(19-a,y,2,1,white)
  }
  r(9,8,15,3,nut);r(10,9,13,1,gold)
  r(7,23,19,2,stripe);r(8,26,10,1,cream)
  if(flour){
   r(16,14,1,9,nut)
   for(const y of [14,17,20]){r(13,y,3,2,oak);r(17,y-1,3,2,gold)}
  }else{
   for(const [x,y] of [[13,13],[10,17],[16,17]]){r(x,y,6,6,navy);r(x+1,y+1,4,4,white)}
  }
  break
 }
 case 'TEA':
  o(16,23,14,3,'#20102955')
  teaLeaves(c,16,20,13)
  r(4,24,3,1,nut);r(7,23,2,1,tan)
  r(22,25,3,1,nut);r(25,24,2,1,'#748039')
  break
 case 'CUP':case 'TEACUP':{
  const fancy=name==='TEACUP'
  if(fancy)plate()
  ball(24,16,6,6,navy,cream);o(25,16,3,3,ink)
  for(let y=11;y<=24;y++){
   const a=10-(fancy?Math.floor(Math.max(0,y-16)/2):0)
   r(14-a,y,2*a+1,1,ink)
   if(y<24){r(15-a,y,2*a-1,1,blue);r(16-a,y,2*a-5,1,fancy?white:ice)}
  }
  ball(14,11,10,4,fancy?gold:navy,white)
  o(14,11,8,2,navy);o(15,12,6,1,fancy?cream:ice)
  if(fancy){o(14,18,3,2,pink);r(13,17,2,2,red);r(8,19,3,1,'#41915b')}
  break
 }
 case 'PAN':
  for(let i=0;i<13;i++){
   r(15+i,15-i,5,5,ink);r(16+i,16-i,3,2,i<5?blue:nut)
  }
  ball(12,20,12,8,navy,'#43435d')
  ball(12,17,12,7,'#96aaba','#303047')
  o(12,17,8,4,ink);r(5,15,4,1,navy);r(8,14,6,1,navy);r(5,23,7,1,blue)
  break
 case 'BREAD':
  ball(16,18,14,9,nut,oak);o(15,15,11,5,tan)
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
   r(9+j*6-Math.floor(i/2),11+i,3,1,cream)
   r(10+j*6-Math.floor(i/2),11+i,1,1,oak)
  }
  break
 case 'BUTTERCUP':
  r(15,15,3,15,'#145348');r(16,14,1,15,'#88be43')
  o(10,23,5,3,'#32743a');o(21,25,4,2,'#83b537')
  for(const [x,y] of [[16,7],[9,12],[23,12],[12,18],[20,18]])ball(x,y,5,5,gold,sun)
  o(16,13,4,4,oak);o(16,12,3,3,gold);r(14,10,2,2,white)
  break
 case 'APPLE':
  ball(16,19,11,10,plum,red);o(12,16,5,5,pink)
  r(9,13,3,3,white);r(15,5,2,8,nut);o(21,6,5,3,'#296137');r(19,5,5,2,'#9cc847')
  break
 default:c.restore();return false
 }
 c.restore()
 return true
}
