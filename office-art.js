const ink='#20182e',shadow='#432334',oak='#793637',cedar='#ac5337',copper='#d87740',
 brass='#ed9b47',gold='#ffd276',ivory='#fff6ca',jade='#286057',teal='#183a42'

export function office(c,t=0){
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function glow(x,y,a,color){
  const g=c.createRadialGradient(x,y,0,x,y,a)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  r(x-a,y-a,2*a,2*a,g)
 }
 function disc(x,y,a,color){
  for(let i=-a;i<=a;i++){
   const k=Math.round(Math.sqrt(a*a-i*i))
   r(x-k,y+i,k*2+1,1,color)
  }
 }
 function frame(x,y,w,h,color,lip=copper){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,color)
  r(x+1,y+1,w-2,1,lip);r(x+1,y+1,1,h-2,lip)
  r(x+1,y+h-3,w-2,2,'#24132d66')
 }
 function post(x,y,h){
  frame(x-7,y,15,h,oak)
  r(x-4,y,3,h,cedar);r(x+3,y,2,h,shadow)
  for(const yy of [y,y+h-8]){
   frame(x-10,yy,21,8,cedar,brass)
   r(x-7,yy+4,15,1,shadow)
  }
 }
 function lamp(x,y){
  frame(x-6,y-8,13,16,oak)
  frame(x-9,y-11,19,6,cedar,gold)
  r(x-6,y-5,13,11,brass);r(x-4,y-5,9,10,ivory)
  frame(x-8,y+5,17,5,oak,gold)
  disc(x,y+11,2,brass)
  glow(x,y,41+Math.round(2*Math.sin(5*t+x)),'#ffb54191')
 }
 c.save()
 // Terracotta paving with a continuous border of green and honey encaustic tiles.
 r(0,0,480,320,shadow)
 for(let j=4;j<=8;j++)for(let i=1;i<=13;i++){
  const x=i*32,y=j*32
  frame(x,y,32,32,(i+j)%2?'#b76547':'#a85641','#da8651')
  r(x+2,y+2,29,1,'#ec9e55')
  for(let n=0;n<12;n++){
   r(x+3+(i*17+j*11+n*7)%21,y+4+(i*7+j*3+n*5)%24,2+n%6,1,n%2?'#ffd18c26':'#51203c26')
  }
  for(const dx of [0,31])for(const dy of [0,31]){
   const X=x+dx,Y=y+dy
   for(let a=0;a<5;a++)r(X-(dx?4-a:0),Y+(dy?-a:a),5-a,1,teal)
   r(X-(dx?1:0),Y-(dy?1:0),2,2,brass)
  }
  if(j===8||i===1||i===13&&j!==5){
   const lines=[]
   if(j===8)lines.push([1,24,i===1?9:0,i===13?24:32])
   if(i===1||i===13)lines.push([0,i===1?9:24,0,j===8?24:32])
   for(const [horizontal,pos,start,end] of lines){
    for(let d=-3;d<=3;d++){
     const color=Math.abs(d)===2?brass:teal
     if(horizontal)r(x+start,y+pos+d,end-start,1,color)
     else r(x+pos+d,y+start,1,end-start,color)
    }
   }
  }
 }
 r(32,128,416,10,'#31132b48');r(32,128,416,4,'#31132b66')
 // Walnut wainscot, broken on the platform side by a moonlit threshold.
 for(const x of [0,448])for(let y=128;y<288;y+=32){
  if(x===448&&y===160)continue
  frame(x,y,32,32,oak);frame(x+5,y+4,22,24,shadow,cedar)
  r(x+8,y+7,16,17,'#612d37')
 }
 for(const [x,y,h] of [[16,128,160],[464,128,32],[464,192,96]])post(x,y,h)
 frame(0,288,480,32,oak)
 for(let x=0;x<480;x+=48)frame(x+2,293,44,21,shadow,cedar)
 frame(0,287,480,6,cedar,brass)
 r(448,160,32,32,'#597b9e')
 for(let x=450;x<480;x+=8)r(x,160,6,32,'#90b8cb')
 r(448,160,3,32,brass);glow(480,176,62,'#99ddff8a')
 for(const y of [146,210])lamp(464,y)
 for(const y of [148,250])lamp(16,y)
 glow(163,214,177,'#ffad422b')
 // North wall
 r(0,0,480,128,ink)
 for(let x=0;x<480;x+=16)frame(x,6,16,115,oak,'#9b4838')
 frame(0,112,480,14,oak)
 frame(0,0,480,12,cedar,brass)
 r(0,6,480,2,shadow)
 // Snow passing in front of the sleeping junction.
 frame(20,14,138,88,cedar,brass)
 const sky=c.createLinearGradient(0,19,0,95)
 sky.addColorStop(0,'#1f2856');sky.addColorStop(1,'#87cfed')
 r(25,19,128,76,sky)
 glow(75,38,28,'#9fe3ff9e');disc(75,38,10,'#fffada')
 for(const [x,y] of [[43,49],[93,45],[117,35],[132,50]])for(let a=0;a<27;a++){
  r(Math.max(25,x-a),y+a,Math.min(x-25,a)+1,1,a<10+(x+a)%4?'#a8def1':'#5986b9')
  r(x+1,y+a,Math.min(152-x,a),1,a<9?'#75a5cc':'#3e5b90')
 }
 r(25,74,128,21,'#89b9db')
 for(let i=0;i<8;i++){
  const x=27+16*i,y=60+i*7%13
  r(x,y,14,19,'#23345a');r(x+10,y-6,2,5,ink)
  for(let a=0;a<6;a++){
   r(x+a,y-a,14-2*a,1,ink)
   r(x+a,y-a-2,14-2*a,2,'#caf4ff')
  }
  for(const dx of [3,9])r(x+dx,y+4,2,4,(i+dx)%3?gold:'#52689a')
 }
 r(25,80,128,15,'#acd8ef')
 for(let x=27;x<153;x+=9)r(x,81,2,14,teal)
 r(25,83,128,2,ink);r(25,82,128,1,'#ecfcff')
 for(let i=0;i<53;i++)r(26+(i*37+Math.floor(t*4))%126,20+(i*23+Math.floor(t*(9+i%5)))%74,1+i%2,1+i%2,'#eeffffcc')
 for(const x of [54,90,126])frame(x,17,5,81,shadow,cedar)
 frame(23,51,132,5,shadow,cedar)
 frame(17,95,144,8,cedar,brass)
 for(const x of [12,162,330,466])post(x,10,113)
 // Two brass fanlights over the wicket grilles.
 for(const x of [208,286]){
  frame(x-38,13,77,83,oak,brass)
  for(let i=-33;i<=33;i++){
   const h=Math.round(Math.sqrt(33*33-i*i))
   r(x+i,53-h,1,42+h,ink)
   r(x+i,54-h,1,2,gold)
   r(x+i,56-h,1,2,copper)
   r(x+i,58-h,1,35+h,teal)
   if(i%8===0){
    const bottom=Math.abs(i)<12?73:91
    r(x+i,58-h,1,bottom-58+h,brass)
    r(x+i+1,58-h,1,bottom-58+h,cedar)
   }
  }
  for(let i=-3;i<=3;i++)for(let j=0;j<=28;j++){
   r(x+Math.round(j*Math.sin(i*.42)),52-Math.round(j*Math.cos(i*.42)),2,2,brass)
  }
  frame(x-33,51,67,5,cedar,gold)
  disc(x,52,7,shadow);disc(x,52,5,brass);disc(x,51,3,gold)
  disc(x,85,13,brass);disc(x,85,11,shadow);disc(x,85,10,ink)
  r(x-10,85,21,8,ink)
 }
 for(const x of [162,330])lamp(x,59)
 // Counter, paired ticket rolls and green leather writing mat.
 frame(150,91,193,23,cedar,brass)
 frame(150,111,193,16,oak)
 for(let x=154;x<342;x+=31)frame(x,115,29,10,shadow,cedar)
 frame(147,109,199,6,oak,gold)
 frame(182,94,53,15,jade,brass)
 for(const x of [258,271]){
  r(x-5,94,11,9,oak);disc(x,98,5,x===258?gold:'#f08957')
  disc(x,98,2,shadow)
 }
 r(271,102,17,5,brass)
 for(const x of [275,281])for(let y=102;y<107;y+=2)r(x,y,1,1,oak)
 // Mechanical departure board with split flaps and a peg rail below.
 frame(345,17,107,45,cedar,brass)
 frame(348,20,101,39,ink,shadow)
 for(let i=0;i<4;i++)for(let j=0;j<14;j++){
  const x=352+j*6+(j>=10?8:0),y=24+i*8
  r(x,y,5,7,'#39303d')
  if(j<9-i%3||j>=10){
   r(x+1,y+1,2+(i+j)%2,4,j>=10?gold:'#dcac75')
   r(x+1+(j+i)%3,y+1,1,2,shadow)
  }
  r(x,y+3,5,1,ink)
 }
 frame(346,73,104,28,cedar,brass)
 for(const x of [368,398,428]){
  disc(x,87,6,oak);disc(x,87,4,brass)
  r(x-2,87,4,7,shadow);r(x-2,86,2,6,gold)
  disc(x,92,3,copper);disc(x,91,2,gold)
 }
 glow(395,79,77,'#ffae4336')
 c.restore()
}
