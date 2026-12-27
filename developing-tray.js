import {paint} from './room-art.js'
import {person} from './town-people.js'
import {develop} from './print-art.js'

let wedding
export function weddingPortrait(){
 if(wedding)return wedding
 const c=new OffscreenCanvas(96,66).getContext('2d',{willReadFrequently:true})
 const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 // The bay and the string of lights from the wedding.
 for(const [y,color] of [[0,'#46566d'],[13,'#839ea8'],[23,'#f3bf98'],[33,'#fbeac4'],[37,'#417782']])
  r(0,y,96,66-y,color)
 for(let i=0;i<60;i++)r(i*13%96,37+i*7%25,3+i%7,1,'#bcd6bb')
 for(let x=0;x<96;x++){
  const y=9-Math.round((x-48)**2/255)
  r(x,y,1,1,'#251d29')
  if(x%11===4){
   r(x,y,1,2,'#251d29');r(x-1,y+2,3,3,'#ffffce')
  }
 }
 for(const x of [0,87]){
  r(x,46,9,20,'#234144')
  for(let i=0;i<11;i++)r(x+i*7%9-2,44+i*9%21,4,4,i%2?'#bc4347':'#ffc6a1')
 }
 for(const [x,kind] of [[-5,'hero'],[38,'pip']]){
  c.save();c.translate(x,12);c.scale(2,2)
  if(kind==='hero')paint(c,kind,0,'down',false)
  else person(c,kind,0)
  c.restore()
 }
 develop(c)
 wedding=c.canvas
 return wedding
}
