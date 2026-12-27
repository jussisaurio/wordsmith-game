import {pixelSprite} from './pixel-sprite.js'
// Wedding cast and props in the same 32px local space as town-people.
const ink='#201b31',plum='#493047',wine='#902f42',red='#df453e',peach='#ff9480',
 navy='#193259',blue='#325991',sea='#4b85bd',silver='#acc9d8',snow='#fffcdf',
 brass='#cc8135',gold='#ffcf50',cream='#fff0bb',white='#fffbec',slate='#405069',
 leather='#803d2e',oak='#b96132',tan='#f2a765',pine='#153c43',green='#137064',mint='#50c599'

function pen(c){
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dot=(x,y,color)=>r(x,y,1,1,color)
 const oval=(x,y,w,h,color)=>{
  r(x+1,y,w-2,h,color)
  r(x,y+1,w,h-2,color)
 }
 const puff=(x,y,w,h,color,edge=ink)=>{
  oval(x,y,w,h,edge)
  oval(x+1,y+1,w-2,h-2,color)
 }
 return {r,dot,oval,puff}
}

export function pear(c){
 const {r,dot,oval,puff}=pen(c)
 const leaf='#4c822d',skin='#a7c533',light='#def054'
 // A narrow neck, broad base and curved stalk under a tipped sailor cap.
 r(16,3,3,6,leather);r(18,1,3,4,leather);r(19,1,2,1,tan)
 puff(20,3,10,5,green);r(22,4,6,1,mint);r(21,6,4,1,leaf)
 for(let y=7;y<=30;y++){
  const w=[3,4,5,5,5,6,6,7,8,9,10,11,11,12,12,12,12,12,11,11,10,9,7,4][y-7]
  r(16-w,y,w*2+1,1,ink)
  if(y===30)break
  r(17-w,y,w*2-1,1,leaf)
  if(y<28)r(17-w,y,w*2-2,1,skin)
  if(y<25)r(17-w,y,w+1,1,light)
 }
 oval(8,18,4,5,cream);r(12,13,2,3,cream)
 for(const [x,y] of [[20,18],[22,22],[14,23],[19,20],[23,19],[15,26]])dot(x,y,leaf)
 c.save();c.translate(-1,4);c.rotate(-.16)
 puff(3,0,14,8,silver);oval(4,1,10,4,snow)
 r(4,5,13,3,ink);r(5,5,11,1,blue);r(5,6,9,1,navy)
 r(4,7,7,1,gold);r(3,8,9,1,ink)
 r(7,3,5,4,navy);r(9,3,1,3,gold);r(8,5,3,1,gold)
 c.restore()
 for(let i=0;i<4;i++){
  const w=[10,9,8,6][i]
  r(16-w,26+i,2*w+1,1,i%2?navy:snow)
 }
}

export function broom(c){
 const {r,puff}=pen(c)
 puff(14,0,5,22,oak);r(15,2,1,16,tan)
 for(let y=17;y<=30;y++){
  const w=4+Math.floor((y-17)*.52)
  r(16-w,y,w*2+1,1,ink)
  if(y===30)break
  r(17-w,y,w*2-1,1,brass)
  for(let i=-3;i<=3;i++)r(16+Math.round(i*w/4),y,1,1,i<1?cream:gold)
 }
 r(10,19,13,3,wine);r(10,20,13,1,red)
 for(const x of [9,17]){puff(x,10,7,6,red);r(x+1,11,3,1,peach)}
 puff(14,11,5,4,wine)
}

function guest(c,t,talking,reading,book){
 const {r,dot,oval,puff}=pen(c)
 const coat=book?'#623f7f':green,trim=book?gold:mint,hair=book?silver:leather
 c.save()
 r(6,28,20,2,'rgba(24,16,39,.32)')
 for(const x of [9,17]){
  r(x,24,6,6,ink);r(x+1,27,4,2,leather);r(x+1,27,2,1,brass)
 }
 c.translate(0,Math.sin(t*2.7+(book?1:0))>.49?-1:0)
 puff(6,15,20,13,coat)
 for(const x of [9,21])r(x,18,2,9,trim)
 r(13,18,6,4,snow)
 c.save()
 c.translate(0,reading?2:0)
 if(book)puff(12,1,8,6,silver)
 puff(7,4,18,13,hair)
 puff(9,7,14,12,tan)
 oval(11,8,10,10,book?'#ffdaab':'#d28251')
 oval(8,5,15,5,hair)
 for(const x of [8,21])r(x,8,3,5,hair)
 for(const x of [12,18]){
  r(x-1,10,3,1,plum)
  r(x,reading?14:12,2,reading||t%4<.1?1:3,ink)
  if(!reading)dot(x,12,white)
 }
 if(book){
  for(const x of [10,17]){
   r(x,12,6,1,leather);r(x,12,1,4,leather);r(x+5,12,1,4,leather)
   r(x+1,15,4,1,leather);dot(x+1,13,white)
  }
  r(15,12,2,1,brass);r(10,6,7,1,white)
 }else{
  puff(7,3,18,7,oak);r(8,5,13,1,tan)
  r(6,8,20,2,ink);r(7,8,18,1,brass)
 }
 if(talking&&Math.sin(t*23)>.05){r(14,16,4,2,ink);r(15,17,2,1,red)}
 else r(15,16,2,1,plum)
 c.restore()
 if(book){
  for(const x of [6,16]){
   r(x,19,10,8,ink);r(x+1,20,8,6,wine)
   r(x+1,20,8,2,cream);r(x+2,23,6,1,brass)
  }
  r(15,21,2,6,leather);r(16,23,1,5,red)
 }else{
  // Brass plate camera with a glass lens and a silver flash reflector.
  r(6,19,20,9,ink);r(7,20,18,7,oak)
  for(const x of [8,23])r(x,20,1,7,gold)
  puff(11,18,10,10,gold);puff(12,19,8,8,navy)
  r(14,20,3,2,sea);dot(14,21,white)
  r(24,14,2,6,slate);puff(22,10,9,8,silver)
  oval(24,11,6,4,white);r(25,13,3,3,gold);dot(26,13,white)
 }
 for(const x of [4,23]){
  puff(x,21,5,5,tan);r(x+1,22,2,1,cream)
 }
 c.restore()
}

export const officiant=pixelSprite(officiantPixels)
function officiantPixels(c,t=0,talking=false,lookDown=false){guest(c,t,talking,lookDown,true)}
export const photographer=pixelSprite(photographerPixels)
function photographerPixels(c,t=0,talking=false){guest(c,t,talking,false,false)}

export function bouquet(c,x,y){
 c.save()
 c.translate(Math.round(x),Math.round(y)+1)
 const {r,dot,puff,oval}=pen(c)
  oval(-10,-4,21,8,pine);oval(-9,-5,18,8,green)
  r(-2,3,5,4,pine);r(-1,4,2,3,mint)
  for(const [dx,dy] of [[-7,-3],[6,-4],[0,-5],[-3,0],[4,0]]){
   r(dx-3,dy-1,7,3,wine);r(dx-1,dy-3,3,7,wine)
   oval(dx-2,dy-2,5,5,red);r(dx-1,dy-2,2,2,peach);dot(dx,dy,gold)
  }
 for(const dx of [-5,1]){oval(dx,2,5,4,wine);r(dx+1,2,2,2,red)}
 r(-1,3,3,2,gold)
 c.restore()
}
