import {links} from './town-map.js'

const offset={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]}
// One grid coordinate per room, derived from the same directed edges as walking.
export function atlas(graph=links){
 const root=Object.keys(graph)[0]
 const positions=new Map([[root,{x:0,y:0}]])
 for(const [room,{x,y}] of positions){
  for(const [direction,to] of Object.entries(graph[room])){
   const [dx,dy]=offset[direction]
   const old=positions.get(to)
   if(old&&(old.x!==x+dx||old.y!==y+dy))throw Error('Inconsistent compass layout at '+to)
   if(!old)positions.set(to,{x:x+dx,y:y+dy})
  }
 }
 if(positions.size!==Object.keys(graph).length)throw Error('Unreachable room in atlas')
 const left=Math.min(...[...positions.values()].map(p=>p.x))
 const top=Math.min(...[...positions.values()].map(p=>p.y))
 return [...positions].map(([room,{x,y}])=>({room,column:x-left+1,row:y-top+1}))
}
