import {printVeniceRoles} from './venice-roles.js'
// A successful skip is evidence. A failed skip only describes these routes,
// never a proof of necessity. Try each exclusion independently.
import {checkpointRoute} from '../town-checkpoints.js'
import {TownSession} from '../town-interactions.js'
import {sites,shapeAt} from '../town-geometry.js'
import {names} from '../town-map.js'
import {fixtures,wedding} from '../town-rules.js'
import {bindInventory,drive} from './town-replay.js'
import {routeFor} from './town-paths.js'

function replay(inputs){
 const game=new TownSession(),s=game.state,trace=[]
 for(const input of inputs){
  const [op,a,b]=input
  const room=s.room
  const target=op==='use'?b:op==='tap'||op==='detach'?a:null
  const owner=fixtures[target]?.handover?.owner
  const step={input,room,target,owner}
  const action=bindInventory(s,input)
  if(!action||!drive(game,action))return
  trace.push({...step,to:s.room})
 }
 if(s.departed)return trace
}
const main=checkpointRoute('ship')
const tail=main.slice(routeFor(1,{collectExtras:false}).length)
const firstRide=tail.findIndex(([op])=>op==='accept')
const loop=tail.slice(firstRide-1,firstRide+1)
const cinema=tail.findIndex(([op,w])=>op==='use'&&w==='DYE')
const withLoop=[...tail.slice(0,cinema-1),...loop,...tail.slice(cinema-1)]
const rocks=checkpointRoute('rocks').slice(routeFor(1,{collectExtras:false}).length)
const fromRocks=[...rocks,['tap','porter'],['accept'],['go','E'],['use','SLIDE','projector'],
 ['go','W'],['tap','porter'],['accept'],['use','SLIDE','back'],...tail.slice(tail.findIndex(([,id])=>id==='crank'))]
const routes=[tail,withLoop,fromRocks].map((railway,i)=>{
 const trace=replay([...routeFor(i,{collectExtras:false}),...railway])
 if(!trace)throw Error('Broken completion route '+i)
 return trace
})
function test(trace,omit){
 return !!replay(trace.filter(step=>!omit(step)).map(step=>step.input))
}
// Cut whole excursions, including the entrance and the walk back.
function bypass(trace,room){
 if(trace[0].room===room)return false
 const path=[]
 for(let i=0;i<trace.length;i++){
  const step=trace[i]
  if(step.to!==room){path.push(step.input);continue}
  while(++i<trace.length&&trace[i].to!==step.room){}
  if(i===trace.length)return false
 }
 return !!replay(path)
}
const actors=new Map()
console.log('Rooms — tested against completed direct, loop and Gull Rock runs')
for(const [room,points] of Object.entries(sites)){
 for(const [id,n] of Object.entries(points)){
  if(!shapeAt(room,n).actor)continue
  if(!actors.has(id))actors.set(id,[])
  actors.get(id).push(room)
 }
 const visited=routes.some(trace=>trace.some(step=>step.room===room))
 const skip=routes.some(trace=>bypass(trace,room))
 const transit=!skip&&routes.some(trace=>test(trace,step=>step.room===room&&step.input[0]!=='go'))
 const role=!visited?'UNVISITED':skip?'BYPASS':transit?'PASS THROUGH':'action'
 console.log(role.padEnd(13),names[room],Object.keys(points).join(', '))
}
console.log('\nCharacters — direct interactions and owned stock')
for(const [id,rooms] of actors){
 const omit=step=>step.target===id||step.owner===id
 const skipped=routes.every(trace=>test(trace,omit))
 const roles=Object.keys(fixtures[id]??{})
 if(Object.values(fixtures).some(f=>f.handover?.owner===id))roles.push('trade')
 if(Object.values(fixtures).some(f=>f.speaker===id))roles.push('travel')
 if(wedding.recipient===id)roles.push('delivery')
 const role=skipped?roles.length?'INDIRECT':'REVIEW':'action'
 console.log(role.padEnd(13),id,rooms.join(', '),roles.join(', '))
}
console.log('REVIEW means the runs finish without their input. Check story, clues and visual roles before cutting. UNVISITED includes alternate destinations.')

printVeniceRoles()
