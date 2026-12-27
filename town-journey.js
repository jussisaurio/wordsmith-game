import {route,exits,gates} from './town-map.js'

// Use the same walkable tiles and doorways as player travel. Each leg
// ends at the edge, so a change of rooms never cuts a stride in half.
export function itinerary(rooms,start,end,world){
 const strides=[]
 for(const [i,room] of rooms.entries()){
  const next=rooms[i+1]
  const gate=next&&exits(room).find(e=>e.to===next)
  if(next&&!gate)throw Error('Missing exit from '+room+' to '+next)
  const steps=route(room,start,gate?.approach??end,gate?0:1,world)
  if(!steps)return null
  if(gate)steps.push(gates[gate.d])
  else if((steps.at(-1)??start)!==end)steps.push(end)
  for(const to of steps){
   strides.push({room,from:start,to})
   start=to
  }
  if(gate){
   const spawn=gate.spawn
   const entry=exits(next).find(e=>e.to===room&&e.approach===gate.spawn)
   strides.push({room:next,from:gates[entry.d],to:spawn})
   start=spawn
  }
 }
 return strides
}
