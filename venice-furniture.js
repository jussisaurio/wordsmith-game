import {tools} from './works-art.js'

const ink='#201934',deep='#14304b',blue='#244867',jade='#287e84',mint='#84e1cb',
 wine='#712941',red='#bc3c45',bronze='#a65539',amber='#ed9846',gold='#ffd979',ivory='#fff4bf',
 plum='#664361',sand='#f8c298',ice='#cafffa',shade='#1b11346b'

export function furniture(c,kind,x,y,w,h){
 c.save()
 c.translate(x,y)
 const {r,oval,line,glow}=tools(c)
 oval(w/2,h-4,w/2-1,3,shade)

 if(kind==='dominoes'){
  for(const a of [6,22]){
   r(a,12,5,17,ink);r(a+1,16,2,11,bronze);r(a+1,23,2,1,gold)
  }
  oval(16,14,15,9,ink);oval(16,12,15,9,bronze);oval(16,11,15,9,gold)
  oval(16,11,14,8,deep);oval(16,11,13,7,jade)
  for(const [a,b,v] of [[6,8,false],[15,6,true],[15,15,false],[21,9,false]]){
   const tile=(i,j,s,t,col)=>v?r(a+j,b+i,t,s,col):r(a+i,b+j,s,t,col)
   tile(-1,-1,9,5,ink);tile(0,0,7,3,ivory);tile(3,0,1,3,bronze)
   tile(1,1,1,1,ink);tile(4,0,1,1,ink);tile(6,2,1,1,ink)
   if(b>8)tile(5,1,1,1,ink)
  }
 }
 if(kind==='glass'){
  const top=17
  r(4,top,88,29-top,ink)
  for(let i=6;i<90;i+=28){
   r(i,20,26,7,bronze);r(i+1,21,24,5,wine)
   r(i+2,22,22,4,bronze)
   r(i+10,22,6,2,ink);r(i+11,22,4,1,gold)
   r(i,27,4,3,ink);r(i+1,27,2,2,amber)
  }
  r(2,top,92,21-top,ink);r(3,top+1,90,19-top,bronze)
  r(3,19,90,1,gold)
  r(4,15,88,4,ink);r(5,16,86,3,wine)
  for(const [a,b,base,light] of [[12,8,jade,mint],[29,5,wine,'#ff7383'],[69,6,blue,'#71bfff'],[84,9,jade,mint]]){
   oval(a,17,6,1,base);r(a-1,b,3,10,light)
   oval(a,b,6,5,base);oval(a,b-1,5,3,light);oval(a+1,b-2,4,2,base)
   r(a-5,b-3,11,1,gold);r(a-4,b-2,2,3,ice);r(a+2,b+1,1,1,ice)
   r(a-4,16,9,1,light)
  }
  // A spun-glass swan with a curled neck and swept wing.
  oval(46,13,10,5,jade);oval(46,12,9,4,mint)
  line(52,12,55,4,4,jade);line(52,11,55,3,2,ice)
  oval(56,4,3,3,mint);r(57,3,1,1,ink);r(59,4,4,2,amber)
  for(let i=0;i<3;i++)line(36+i,5+i*3,47,12+i,2,i===1?jade:ice)
  r(41,17,12,1,gold)
 }
 if(kind==='kiln'){
  r(22,2,20,26,ink);r(24,3,16,22,bronze);r(25,4,4,18,amber)
  r(19,1,26,6,ink);r(20,2,24,3,plum);r(20,2,24,1,sand)
  oval(32,34,27,24,ink);oval(32,34,25,22,bronze)
  r(5,34,55,25,ink);r(7,33,51,23,bronze)
  for(let j=0;j<9;j++){
   const left=[24,16,11,9,8,8,8,8,8][j]
   for(let i=left;i<=64-left-6;i+=10){
    const a=i+(j%2?2:0)
    r(a,13+5*j,8,4,a>38?wine:red);r(a,13+5*j,7,1,a>38?bronze:amber)
   }
  }
  for(const j of [29,54]){
   r(3,j,58,6,ink);r(4,j+1,56,3,plum);r(5,j+1,52,1,sand)
   for(let i=7;i<60;i+=8)r(i,j+2,2,2,amber)
  }
  for(const [a,col] of [[18,ink],[16,sand],[14,bronze],[13,ink],[11,wine]]){
   oval(32,41,a,a,col);r(32-a,41,2*a+1,14,col)
  }
  for(let i=0;i<21;i++){
   const n=5+Math.round(11*Math.abs(Math.sin(i*.48))*(1-Math.abs(i-10)/14))
   for(const [k,col] of [[n,red],[n-3,amber],[Math.ceil(n/2),gold],[3,ivory]])r(22+i,54-k,1,k,col)
  }
  r(13,54,39,6,ink);r(14,54,37,2,amber);r(17,54,30,1,ivory)
  glow(32,44,20,'#ff932993')
 }
 c.restore()
}
