import {tools} from './works-art.js'

const ink='#201a3b',shade='#23163555',gold='#ffd97c',ivory='#fff4c2',
 rose=['#663154','#b24565','#ed7569','#ffb374'],jade=['#213f64','#226276','#40a89c','#99e1c4'],
 violet=['#422858','#704277','#b9709d','#fda999']

// A shell with a walk spiralling inward and a row of lit portholes.
function shell(p,x,y,a,colors,dir){
 const {r,oval,line}=p,[deep,mid,bright,rim]=colors
 oval(x,y,a+1,a+1,ink)
 oval(x,y,a,a,mid);oval(x-2,y-2,a-2,a-2,bright)
 for(let i=0;i<30;i++){
  const angle=i*Math.PI/15,s=Math.sin(angle),d=Math.cos(angle)*dir
  line(x+a*.5*d,y+a*.5*s,x+(a-1)*d,y+(a-1)*s,1,i%2?mid:rim)
 }
 for(const [w,col] of [[5,deep],[3,mid],[2,rim]]){
  for(let i=0;i<=a*10;i++){
   const k=i/(a*10),angle=k*10+1.25,b=a*(1-k)*.94
   r(x+dir*b*Math.cos(angle)-(w>>1),y+b*Math.sin(angle)-(w>>1),w,w,col)
  }
 }
 for(const angle of [2.4,3.04,3.68,4.32,4.96]){
  const u=Math.round(x+dir*Math.cos(angle)*a*.69),v=Math.round(y+Math.sin(angle)*a*.69)
  oval(u,v,3,3,deep);oval(u,v,2,2,ink);oval(u,v,1,1,gold);r(u,v-1,1,1,ivory)
 }
}

function house(p,x,y,a,colors,dir){
 const {r,oval,glow,line}=p,[deep,mid,bright,rim]=colors
 const by=y-a
 // Chimneys curve up around the outer whorl like the flutes of a conch.
 for(const d of [-1,1]){
  for(let i=0;i<a;i++){
   const u=x+d*(a-5+Math.round(9*(i/a)**2))
   r(u-5,by-i,10,1,ink);r(u-4,by-i,7,1,mid);r(u-3,by-i,2,1,rim)
  }
  const u=x+d*(a+3)
  oval(u,by-a,7,3,ink);oval(u,by-a,6,2,rim);oval(u,by-a-1,4,1,deep)
 }
 shell(p,x+3*dir,by,a,colors,dir)
 // The lip sweeps down to form a water gate.
 for(let i=-a;i<=a;i++){
  const u=x+i,b=Math.round(by+Math.sin(i/a*2)*dir*3+2)
  r(u,b,1,y-b,ink)
  if(Math.abs(i)<a-1){
   r(u,b+2,1,y-b-4,i<-a*.6?deep:i>a*.8?bright:mid)
   r(u,b-1,1,2,rim);r(u,b+1,1,2,deep)
   if(i%5===0)r(u,b+2,2,2,bright)
  }
 }
 for(const d of [-1,0,1]){
  const u=x+d*Math.floor(a*.57),v=y-(d?10:9),w=d?4:6
  oval(u,v,w+1,w+1,rim);oval(u,v,w,w,ink)
  r(u-w,v,2*w+1,y-v,ink);r(u-w+1,v,2*w-1,y-v-1,deep)
  oval(u,v,w-2,w-2,gold);r(u-w+2,v,w*2-3,3,gold)
  r(u-2,v-w+3,1,w-1,ivory);r(u,v-w+1,1,w+4,deep)
  r(u-w,v,2*w+1,1,deep);glow(u,v,10,'#ffb04566')
  if(d){
   r(u-6,v+5,13,3,ink);r(u-6,v+4,13,1,rim)
   for(let j=-5;j<=5;j+=2)r(u+j,v+1,1,4,ink)
   r(u-6,v+1,13,1,ink)
   for(let j=0;j<4;j++){
    r(u-7+j*2,v+2-j%2,2,2,'#2e736c');r(u-7+j*2,v-j%2,2,2,j%2?'#ff785f':ivory)
   }
  }else if(a>24){
   line(u-7,v-4,u,v-10,2,rim);line(u,v-10,u+7,v-4,2,rim)
   oval(u,v-10,2,2,deep);oval(u,v-10,1,1,gold)
  }
 }
 for(const d of [-1,1]){
  const u=x+d*(a-3)
  r(u-1,y-7,4,10,ink);r(u,y-7,1,10,rim);r(u-2,y-8,6,2,deep)
  r(u-2,y-9,6,1,rim)
 }
 for(let i=0;i<12;i++){
  const u=x-a+i*13%(2*a-8)
  r(u,y+1+i%6,4+i%6,1,i%3?shade:'#ffb67099')
 }
}
export function homes(c,room){
 if(room!=='quay'&&room!=='bridge')return
 const p=tools(c)
 if(room==='quay'){
  house(p,37,85,21,jade,1)
  house(p,110,88,18,violet,1)
  house(p,76,93,31,rose,-1)
  house(p,192,87,20,violet,1)
  house(p,292,91,27,jade,-1)
  // Pegged shirts with two rows of sleeves.
  for(let i=0;i<56;i++)p.r(37+i,39+7*Math.sin(i*Math.PI/55),1,1,ink)
  for(const [i,color] of [[6,ivory],[20,'#70e1c2'],[34,'#ffa473']]){
   const y=39+Math.round(7*Math.sin(i*Math.PI/55))
   p.r(37+i,y,8,10,color)
   for(const j of [1,5])p.r(35+i,y+j,12,2,color)
   p.r(38+i,y-1,1,2,ink);p.r(43+i,y-1,1,2,ink)
  }
 }else{
  house(p,294,89,29,rose,-1)
  house(p,245,89,22,jade,1)
 }
}

// Foreground dwellings rise up out of the side channels.
export function canalHouse(c,quay){
 const p=tools(c)
 if(quay){
  house(p,454,289,26,violet,-1)
  house(p,406,297,35,jade,1)
 }else{
  house(p,50,287,32,rose,1)
  house(p,99,295,23,violet,-1)
 }
}

// Verdigris colossus, with the bridge built between its coiled arms.
export function guardian(c){
 const {r,oval,line}=tools(c)
 const [deep,mid,light,edge]=jade
 function curl(x,y,a,dir,rotation){
  for(const [size,col,dy] of [[2,ink,1],[0,mid,0],[-1,light,-1],[-3,edge,-2]]){
   for(let i=0;i<150;i++){
    const t=i/150,d=a*(1-t),angle=t*7.7+rotation
    const u=x+dir*d*Math.cos(angle),v=y+d*Math.sin(angle)
    const w=Math.max(0,Math.round((1-t)*5)+size)
    oval(Math.round(u),Math.round(v)+dy,w,w,col)
   }
  }
  for(let i=0;i<7;i++){
   const t=i*.055,d=(a+4)*(1-t),angle=t*7.7+rotation
   const u=x+dir*d*Math.cos(angle),v=y+d*Math.sin(angle)
   oval(u,v+1,2,2,deep);oval(u,v,1,1,gold)
  }
 }
 curl(60,64,23,-1,0)
 curl(15,77,22,1,0)
 for(const [x,y,a,b,col] of [[39,56,26,27,ink],[39,56,24,26,mid],[37,53,22,23,light],[32,47,15,14,edge],[34,49,15,13,light]]){
  oval(x,y,a,b,col)
 }
 for(const d of [-1,1]){
  const x=39+d*13
  for(const [a,b,col] of [[11,10,deep],[10,9,edge],[8,7,ink],[7,6,gold],[5,4,deep]])oval(x,65,a,b,col)
  line(x-8,56-d*2,x+7,56+d*2,4,mid);line(x-8,56-d*2,x+7,56+d*2,1,edge)
  r(x-3,63,4,2,ivory)
 }
 for(let i=0;i<5;i++){
  const x=39+(i-2)*6,y=40+Math.abs(i-2)*2
  oval(x,y,2,3,mid);oval(x,y-1,1,2,edge)
 }
 oval(39,81,18,11,mid)
 curl(19,100,24,1,-.8)
 curl(52,104,26,-1,-1.15)
 curl(36,90,11,1,-1)
}
