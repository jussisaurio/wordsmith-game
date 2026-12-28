import {rooms,edges,labels} from '../venice-map.js'
import {Venice} from '../venice-engine.js'
import {wordActors,parse} from '../venice-words.js'
import {crossings,crossing,replay} from './venice-play.js'
import {parcel,visits} from './venice-visits.js'
import {veniceScripts} from './venice-dialogue.js'

const identity=id=>id==='king'?'mate':id
// Record a speaker even if the player never tapped that character. Count
// targeting a statue separately from a speaking appearance after it wakes.
function trace(actions){
 const steps=[],heard=new Set()
 let finished=false
 replay(actions,({before,action,events,state})=>{
  const [verb,a,b]=action
  const site=verb==='use'?b:verb==='tap'||verb==='hold'?a:null
  const s=new Venice(before)
  const n=rooms[before.room].sites[site]
  const target=n==null?null:identity(s.actor(site)??wordActors[parse(s.tile(n)?.word).base])
  const transit=before.room!==state.room&&verb==='tap'&&Object.hasOwn(edges,site)
  const scene=transit&&events.some(e=>e.dialogue?.length||e.film)
  steps.push({room:before.room,to:state.room,action,target,transit,scene})
  for(const event of events){
   for(const [id] of event.dialogue??[])heard.add(identity(id))
   if(event.end)finished=true
  }
 })
 return {steps,heard,finished}
}

function skipRoom(path,room){
 if(path[0].room===room)return
 const cut=[]
 for(let i=0;i<path.length;i++){
  const step=path[i]
  if(step.to!==room){cut.push(step.action);continue}
  while(++i<path.length&&path[i].to!==step.room){}
  if(i===path.length)return
 }
 return cut
}

function completes(actions,avoid){
 if(!actions)return false
 let trial
 try{trial=trace(actions)}catch(error){
  // replay() rejects missing inputs and routes broken by the omission.
  if(!/^(Missing |No |\d+ )/.test(error.message))throw error
  return false
 }
 return trial.finished&&trial.steps.every(step=>!avoid(step))
}

export function veniceRoles(){
 const routes=[...crossings()].map(v=>crossing(v).actions)
 const runs=routes.map(trace)
 if(runs.some(r=>!r.finished))throw Error('Missing end screen on a Venice crossing')
 const optional=[visits(),...['post','hand','share'].map(parcel)].map(trace)
 const actors=new Set(veniceScripts().map(({card})=>identity(card.id)))
 for(const {steps,heard} of [...runs,...optional]){
  for(const id of heard)actors.add(id)
  for(const {target} of steps)if(target)actors.add(target)
 }
 actors.delete('hero')
 const streets=Object.keys(rooms).map(room=>{
  const entered=step=>step.room===room||step.to===room
  const action=step=>step.room===room&&!step.transit
  const visits=runs.filter(r=>r.steps.some(entered)).length
  const skip=visits<runs.length||runs.some(r=>completes(skipRoom(r.steps,room),entered))
  const onArrival=step=>step.to===room&&step.scene
  const transit=!skip&&runs.some(r=>completes(r.steps.filter(step=>!action(step)).map(step=>step.action),action))
  const automatic=transit&&runs.every(r=>r.steps.some(onArrival))
  return {room,visits,kind:!visits?'UNVISITED':skip?'BYPASS':automatic?'arrival scene':transit?'PASS THROUGH':'action'}
 })
 const cast=[...actors].sort().map(id=>{
  const target=step=>step.target===id
  const direct=runs.filter(r=>r.steps.some(target)).length
  const spoken=runs.filter(r=>r.heard.has(id)).length
  const skip=direct<runs.length||runs.some(r=>completes(r.steps.filter(step=>!target(step)).map(step=>step.action),target))
  const extra=optional.some(r=>r.heard.has(id)||r.steps.some(target))
  const kind=!skip?'action':direct?'alternate':spoken?'scene':extra?'detour':'REVIEW'
  return {id,direct,spoken,kind}
 })
 return {total:runs.length,streets,cast}
}
export function printVeniceRoles(){
 const {total,streets,cast}=veniceRoles()
 console.log('\nVenice — '+total+' completed crossings. Counts exclude the arrival film and optional dialogue walks.')
 for(const {room,visits,kind} of streets)console.log(kind.padEnd(13),String(visits).padStart(2),rooms[room].name)
 console.log('\nResidents     targeted  heard   actor')
 for(const {id,direct,spoken,kind} of cast)
  console.log(kind.padEnd(13),String(direct).padStart(6),String(spoken).padStart(7),'   '+labels[id])
 console.log('Targeted includes word edits. Heard includes scripted scenes. Detour means only the extra walks found them. REVIEW means neither set encountered them.')
}
