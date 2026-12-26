// Finished foods are whole objects. Their serving dishes are part of the art.
const biscuits=new Set(['BUTTER CRACKER','WATER CRACKER','HONEY CRACKER','HONEY BUTTER CRACKER','TEA CRACKER'])
const teas={
 'BUTTER TEA':['#8c3341','#df5746','#efb675','#ffdf9a'],
 'HONEY TEA':['#135d61','#35b4a1','#b74e18','#ff9820'],
 'FLOWER TEA':['#85335b','#f17da3','#b03060','#f77985'],
 'ROCK TEA':['#413149','#846384','#771c18','#c34722']
}
// A serving dish belongs to the standalone icon. Pour just the liquid
// into the actual receiver, keeping the colour of the brew and its garnish.
const drinks={
 'HONEY WATER':['#b26916','#ffca45'],'FLOWER WATER':['#638cc4','#dbdcff'],
 FIREWATER:['#91400f','#d97617'],WATER:['#267ac4','#65dafe']
}
export function drawDrink(c,name,x,y,width,t){
 const tea=Object.hasOwn(teas,name)&&teas[name]
 const colors=tea?tea.slice(2):Object.hasOwn(drinks,name)&&drinks[name]
 if(!colors)return false
 const r=(a,b,w,h,color)=>{c.fillStyle=color;c.fillRect(x+a,y+b,w,h)}
 r(-width,-1,2*width+1,3,colors[0])
 r(2-width,-2,2*width-3,3,colors[1])
 r(3-width,-2,3,1,'#fbfff7');r(2,0,1,1,'#fbfff7')
 if(tea)for(const d of [-3,3])for(let i=0;i<5;i++)r(d+Math.round(Math.sin(i+t*4)),-9+i,1,1,'#fff7e0b0')
 if(name==='FLOWER TEA'||name==='FLOWER WATER'){
  r(-2,-4,5,3,'#fff4fc');r(-1,-5,3,5,'#fff4fc');r(-1,-4,2,2,'#ffb422')
 }
 if(name==='BUTTER TEA'){r(-3,-4,6,3,'#ef9522');r(-3,-5,6,3,'#ffea63')}
 return true
}
export function snacks(c,name,t=0){
 const tea=Object.hasOwn(teas,name)&&teas[name]
 if(!tea&&!biscuits.has(name)&&!['HONEY WATER','HONEY BUTTER','HONEYCOMB CAKE','CAKE BAR'].includes(name))return false
 c.save()
 const ink='#28182e',crust='#81362a',toast='#c46733',bread='#efad53',cream='#ffdb90',white='#ffffdd'
 const sun='#fff05e',gold='#ffab18',amber='#d7570e',ice='#bcf2ff',blue='#5daabf',navy='#385381'
 function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(x,y,a,b,col){
  for(let i=-b;i<=b;i++){
   const k=Math.round(a*Math.sqrt(1-i*i/(b+.2)**2))
   r(x-k,y+i,k*2+1,1,col)
  }
 }
 function pat(x,y){
  r(x-6,y-3,12,8,crust);r(x-5,y-2,10,6,gold)
  r(x-5,y-2,10,4,sun);r(x-5,y-2,9,1,white);r(x-5,y-1,2,4,white)
 }
 function syrup(x,y){
  for(let i=0;i<3;i++){
   const u=x+i*2,v=y+i*4
   r(u,v,4,4,amber);r(u,v,3,3,gold);r(u,v,1,2,white)
  }
  const h=2+Math.floor((1+Math.sin(4*t))*1.5)
  r(x+4,y+11,3,h,amber);r(x+4,y+10,2,h+1,gold)
 }
 oval(16,26,13,3,'#21163566')
 if(biscuits.has(name)){
  const pale=name==='WATER CRACKER',dark=name==='TEA CRACKER'
  for(const [a,b,y,col] of [[12,10,18,ink],[11,9,18,toast],[11,9,16,pale?cream:bread],[10,8,15,dark?bread:pale?white:cream]]){
   oval(16,y,a,b,col)
   for(let j=0;j<12;j++)oval(16+Math.round((a-1)*Math.cos(j*Math.PI/6)),y+Math.round((b-1)*Math.sin(j*Math.PI/6)),2,2,col)
  }
  for(const x of [10,16,22])for(const y of [10,15,20]){
   r(x-1,y,2,2,white);r(x-1,y-1,2,2,pale?bread:toast);r(x-1,y-1,1,1,crust)
  }
  if(name.includes('BUTTER'))pat(14,13)
  if(name.includes('HONEY')){
   oval(19,18,6,3,amber);oval(18,17,6,2,gold)
   syrup(16,9);r(13,16,4,1,sun)
  }
  if(dark){
   r(13,9,6,12,crust);r(10,9,12,3,crust);r(14,11,4,9,cream);r(11,10,10,1,cream)
  }
  if(pale)for(const [x,y] of [[12,12],[18,8],[21,17],[12,21],[14,17]])r(x,y,2,1,'#cfbda1')
 }else if(tea){
  const [base,glaze,brew,light]=tea
  for(let i=0;i<2;i++)for(let j=0;j<6;j++){
   const x=11+i*7+Math.round(Math.sin(t*5+j*.7+i))
   r(x,3+j,2,1,'#fffae7b0')
  }
  oval(16,24,14,4,ink);oval(16,24,13,3,base);oval(16,23,12,2,cream)
  r(9,21,14,5,ink);r(10,21,12,4,glaze)
  for(let i=0;i<11;i++){
   const a=12-Math.floor(i*i/16)
   r(16-a,12+i,2*a+1,1,ink);r(17-a,12+i,2*a-1,1,base)
   r(17-a,12+i,a+4,1,glaze);r(18-a,12+i,2,1,i<8?cream:gold)
  }
  oval(16,12,12,4,ink);oval(16,12,11,3,white);oval(16,12,10,2,brew);oval(14,13,6,1,light)
  r(13,20,7,1,gold);r(15,19,3,3,sun)
  if(name==='BUTTER TEA')pat(15,10)
  if(name==='HONEY TEA')syrup(18,8)
  if(name==='FLOWER TEA'){
   for(let i=0;i<6;i++)oval(17+Math.round(Math.cos(i*1.05)*4),10+Math.round(Math.sin(i*1.05)*3),2,2,white)
   oval(17,10,2,2,gold);r(16,9,2,2,sun)
  }
  if(name==='ROCK TEA')for(const [x,y] of [[10,11],[15,12],[19,10]]){r(x,y,4,2,ink);r(x,y,2,1,'#a7c44b')}
 }else if(name==='HONEY WATER'){
  r(5,6,22,18,ink);r(6,7,20,17,blue);oval(16,24,11,4,ink);oval(16,24,10,3,blue)
  r(7,7,18,16,ice);oval(16,23,9,3,amber)
  r(7,11,18,12,cream);r(7,18,18,5,gold)
  oval(16,11,9,2,gold);oval(16,6,11,3,ink);oval(16,6,10,2,ice);oval(16,6,8,1,navy)
  r(8,9,2,13,white);r(23,11,1,11,white)
  for(let i=0;i<4;i++)r(13+(i*5)%9,23-Math.floor((i*3+t*4)%12),2,2,white)
 }else{
  oval(16,24,15,5,ink);oval(16,24,14,4,navy);oval(16,23,13,3,ice);oval(16,23,11,2,white)
  if(name==='HONEY BUTTER'){
   pat(12,19);pat(20,18);pat(15,13);pat(15,9);syrup(16,6)
  }else if(name==='HONEYCOMB CAKE'){
   r(4,10,24,15,ink);r(5,11,22,13,crust);r(5,12,20,11,'#63962c')
   r(5,12,18,10,'#bfe552')
   for(let i=0;i<6;i++){
    const x=6+3*i,y=13+i%3
    r(x,y,2,7,'#3f6827');r(x,y+1,1,4,ink);r(x+2,y,1,6,'#edfd87')
   }
   r(8,5,23,1,ink)
   for(let i=4;i>=0;i--){
    r(4+i,10-i,24,1,ink);r(5+i,10-i,22,1,i===0?toast:bread)
   }
   r(27,11,3,12,crust);r(29,10,2,12,ink);r(27,22,2,2,ink)
  }else{
   r(3,14,26,10,ink);r(4,15,24,8,toast);r(4,18,24,2,cream)
   r(4,12,24,5,'#ff8294')
   r(7,9,24,1,ink)
   for(let i=4;i>=0;i--){
    r(3+i,14-i,25,1,ink);r(4+i,14-i,23,1,i===0?'#fed2b9':white)
   }
   for(const x of [7,12,19,23])r(x,14,2,x%3+3,white)
   oval(16,9,3,3,ink);oval(16,9,2,2,'#ef2948');r(15,8,1,1,white);r(16,4,1,3,crust)
  }
 }
 c.restore()
 return true
}
