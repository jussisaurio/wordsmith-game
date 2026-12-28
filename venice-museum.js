// The same boat in the wreck and on the quay. The name belongs to the hull,
// so the cabin can change height without displacing the lettering.
const ink='#201934',navy='#163958',red='#bc3c45',cream='#fff4bf',gold='#ffd979',teal='#287e84'
const letters={M:[17,27,21,17,17],U:[17,17,17,17,14],S:[15,16,14,1,30],E:[31,16,30,16,31]}
export function museumBoat({r,oval,line},x,y,h=35,gilded=false){
 const roof=y-h-13,paint=gilded?gold:red
 const cabin=gilded?'#eda042':cream
 r(x-30,roof,61,h+2,ink);r(x-28,roof+2,57,h-1,cabin)
 for(let j=-25;j<25;j+=11){
  r(x+j,roof+5,8,h-7,ink);r(x+j+1,roof+6,6,h-9,navy)
  r(x+j+1,roof+6,5,2,teal);r(x+j+1,roof+6,1,5,'#baffef')
 }
 r(x-33,roof,67,5,ink);r(x-31,roof+1,63,2,paint)
 r(x-30,roof+1,60,1,gold)
 for(const d of [-1,1]){
  const a=x+d*32
  line(a,y-24,x+d*45,y-24,2,ink)
  for(const dx of [0,6,12])r(a+dx*d,y-24,1,12,cream)
 }
 for(let j=0;j<16;j++){
  const inset=Math.floor(j*.68)
  r(x-49+inset,y-16+j,99-inset*2,1,j===0||j===15?ink:j<=2?gold:j<11?navy:j===11?cream:paint)
 }
 for(const a of [-32,32]){
  oval(x+a,y-17,8,8,ink);oval(x+a,y-17,7,7,cream)
  r(x+a-2,y-24,5,15,paint);r(x+a-7,y-19,15,5,paint);oval(x+a,y-17,4,4,ink);oval(x+a,y-17,3,3,navy)
 }
 r(x-22,y-24,45,11,ink);r(x-21,y-23,43,9,gold);r(x-20,y-22,41,7,navy)
 let pen=x-17
 for(const glyph of 'MUSEUM'){
  letters[glyph].forEach((bits,j)=>{for(let i=0;i<5;i++)if(bits&(16>>i))r(pen+i,y-21+j,1,1,cream)})
  pen+=6
 }
}
