// Keep the openings of the empty vessels clear for the shared contents layer.
export function utensils(c,name,t=0){
 const ink='#27182d',nut='#743633',oak='#c56332',tan='#ffb963',white='#fffae0',gold='#ffdf55'
 const iron='#414059',steel='#72769b',silver='#b6cae1',mint='#84e1bc',jade='#2c907b',pine='#19505c'
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function oval(x,y,a,b,color){
  for(let i=-b;i<=b;i++){
   const h=Math.round(a*Math.sqrt(1-(i/(b+.15))**2))
   r(x-h,y+i,h*2+1,1,color)
  }
 }
 function shadow(a){oval(16,27,a,2,'#19102866')}
 function blaze(y,height){
  // Independent tongues widen at the base and bend in the same breeze.
  for(const [x,scale] of [[10,.7],[22,.64],[16,1]]){
   const h=Math.round((height-2)*scale+2*Math.sin(x+t*8))
   for(let i=0;i<h;i++){
    const u=i/h,dx=Math.round(3*u*Math.sin(6*t+u*5+x*.3))
    const w=Math.round((1-u)*4+Math.sin(u*6))
    r(x+dx-w,y-i,2*w+1,1,'#ed4122')
    if(w>0)r(x+dx-w+1,y-i,2*w-1,1,'#ff9b23')
    if(w>1&&u<.6)r(x+dx-w+2,y-i,2*w-3,1,gold)
    if(u<.25)r(x+dx-1,y-i,3,1,white)
   }
  }
  for(const x of [10,20]){
   const age=(t*1.6+x*.43)%1
   r(x+Math.round(2*Math.sin(t*7+x)),Math.round(y-height+6-age*6),1,2,age>.5?tan:gold)
  }
 }
 c.save()
 switch(name){
 case 'TEA BOWL':
  shadow(9)
  oval(16,25,7,3,ink);oval(16,24,6,2,jade)
  for(let i=0;i<=13;i++){
   const w=12-Math.floor(i*i/25)
   r(16-w,11+i,2*w+1,1,ink);r(17-w,11+i,2*w-1,1,pine)
   r(18-w,11+i,w+1,1,jade);r(19-w,11+i,2,1,mint)
  }
  oval(16,11,12,5,ink);oval(16,11,11,4,mint);oval(16,11,9,3,pine)
  oval(16,12,8,2,jade);r(8,9,4,1,white)
  for(const [a,b] of [[13,18],[19,19],[15,21]]){
   r(a-1,b,3,1,white);r(a,b-1,1,3,white);r(a,b,1,1,tan)
  }
  break
 case 'WATER BOWL':
  shadow(13)
  oval(16,23,14,5,ink);r(3,15,27,9,ink)
  oval(16,22,13,4,'#325391')
  for(let i=0;i<=8;i++){
   const w=11+Math.floor(i*.25)
   r(16-w,15+i,2*w+1,1,ink);r(17-w,15+i,2*w-1,1,'#347fcc')
   r(18-w,15+i,3,1,'#6ccbeb')
  }
  oval(16,15,13,5,ink);oval(16,15,12,4,white);oval(16,15,10,3,'#33466a')
  oval(16,16,8,2,steel);r(3,24,5,1,silver);r(8,25,5,1,white)
  for(const x of [11,17,23]){r(x,21,1,1,white);r(x-1,22,3,2,white)}
  break
 case 'CAKE PAN':
  shadow(13)
  // Wide rolled rim and a brass springform latch.
  oval(16,22,13,5,ink);r(3,13,27,10,ink)
  oval(16,21,12,5,iron);r(4,13,25,10,iron);r(6,15,13,9,steel)
  r(8,16,3,8,silver);r(12,17,1,7,white)
  oval(16,13,14,6,ink);oval(16,13,13,5,silver);oval(16,13,11,4,iron)
  oval(16,14,10,3,steel);r(8,9,6,1,white);r(15,17,8,1,white)
  r(22,17,1,8,ink);r(19,19,8,5,ink);r(20,20,6,3,oak);r(20,20,6,1,gold)
  r(23,20,2,3,tan)
  break
 case 'FIRE BOWL':
  shadow(12)
  oval(16,26,8,2,ink);r(9,25,15,2,tan);r(12,19,9,6,ink);r(14,20,5,5,oak)
  oval(16,15,12,8,ink);oval(16,15,11,7,nut);oval(14,15,7,7,oak)
  oval(16,15,14,5,ink);oval(16,15,13,4,tan);oval(16,15,11,3,nut)
  blaze(16,15)
  for(const x of [9,15,21])r(x,19,2,2,gold)
  break
 case 'FIRE PAN':
  shadow(12)
  for(const x of [6,21]){r(x,21,4,7,ink);r(x+1,22,1,5,steel)}
  r(0,15,32,5,ink);r(1,16,30,2,silver);r(3,13,26,11,ink)
  r(4,14,24,9,iron);r(6,15,20,5,nut)
  blaze(19,17)
  r(3,19,26,2,ink);r(4,20,24,1,silver)
  for(let x=6;x<27;x+=4)r(x,22,2,1,tan)
  break
 case 'WOOD FIRE':
  shadow(13)
  for(const d of [1,-1]){
   for(let layer=0;layer<3;layer++){
    for(let i=0;i<20;i++){
     const x=16+d*(i-10),y=18+Math.floor(i*.35)
     r(x,y-3+layer,1,8-2*layer,[ink,nut,oak][layer])
    }
   }
   const x=16+d*10
   oval(x,24,4,4,ink);oval(x,24,3,3,tan);oval(x,24,1,1,nut)
  }
  blaze(20,19)
  break
 case 'TEA BAR':
  shadow(13)
  r(4,7,24,21,ink);r(6,9,20,17,nut);r(8,12,16,9,ink)
  r(3,20,26,4,ink);r(4,21,24,2,tan)
  for(let i=0;i<5;i++){
   r(6+4*i,23,3,4,oak);r(6+4*i,24,1,3,tan)
   const color=i%2?white:mint
   r(6+4*i,4,4,9,ink);r(6+4*i,5,4,5,color)
   r(6+4*i,10,4,2,i%2?tan:jade)
  }
  r(2,8,28,5,ink);r(3,9,26,2,jade)
  for(let i=0;i<5;i++)r(4+i*5,9,4,4,i%2?white:mint)
  oval(12,18,4,2,jade);r(10,15,5,2,mint);r(12,14,1,1,gold)
  r(15,17,3,2,mint);r(17,16,2,2,mint)
  r(20,17,5,3,white);r(21,17,3,1,oak)
  r(22+Math.floor(Math.sin(t*5)),14,1,2,silver)
  break
 case 'WATER BAR':
  shadow(14)
  r(3,5,26,22,ink);r(4,6,24,20,'#518052');r(9,6,14,20,oak)
  for(let i=0;i<19;i++){r(10+(i*9)%12,6+i,2,1,tan)}
  for(let i=0;i<26;i++){
   const y=20-Math.floor(i*.42)
   r(i+3,y-5,1,4,'#3299d8');r(i+3,y-4,1,1,(i+Math.floor(t*8))%7===0?white:'#84eff2')
   r(i+3,y,1,6,ink);r(i+3,y+1,1,4,nut);r(i+3,y+1,1,2,tan)
   if(i%8===3)r(i+3,y+1,1,2,ink)
  }
  break
 default:c.restore();return false
 }
 c.restore()
 return true
}
