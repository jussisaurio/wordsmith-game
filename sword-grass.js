import {at,xy} from './town-geometry.js'

// Planted in strips, away from paths, flower beds and buildings.
const beds={
 island:[[3,4,5],[4,4,6],[3,10,11],[4,10,12],[6,5,5],[7,4,5],[7,10,12],[8,11,12]],
 orchard:[[3,6,7],[4,5,7],[4,11,12],[5,4,5],[6,2,4],[7,3,4],[6,10,11],[7,9,10]],
 mill:[[4,2,3],[6,3,5],[7,4,5],[6,11,12],[7,10,12]],
 quay:[[4,2,3],[6,5,6],[7,4,6],[7,8,9],[8,9,9]]
}
export const grass=Object.fromEntries(Object.entries(beds).map(([room,rows])=>[room,
 rows.flatMap(([y,start,end])=>Array.from({length:end-start+1},(_,i)=>at(start+i,y)))]))

const heading={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}
export const swingDuration=.36
export const sweepEnd=.7
export function sweep(s,face,progress){
 const [x,y]=xy(s.pos),[dx,dy]=heading[face]
 const cut=[]
 for(const n of grass[s.room]??[]){
  const [a,b]=xy(n)
  const ahead=(a-x)*dx+(b-y)*dy
  const side=((b-y)*dx-(a-x)*dy)*(face==='right'?1:-1)
  if(n!==s.pos&&(ahead!==1||Math.abs(side)>1))continue
  if(progress<.45+side*.11||s.objects[s.room][n])continue
  const mown=s.mown[s.room]??=new Set()
  if(mown.has(n))continue
  mown.add(n)
  cut.push(n)
 }
 return cut
}
