import {mkdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {names} from '../town-map.js'
import {rooms,edges} from '../venice-map.js'
import {plan} from './recovery.js'
import {allRoutes} from './venice-play.js'

const carried=game=>game.pack().map(item=>item.word+(item.load?.amount?' ['+item.load.material+']':''))
const inventoryAt=game=>new Map(game.s.world.all().map(item=>[item.id,item]))
const unique=(a,b)=>a.filter(word=>!b.includes(word))

// Keep edges restricted to concrete item identity. Equal spellings, adjacent
// steps and repeated visits to a fixture do not establish a dependency.
export function transfers(before,after,last,index){
 const connections=[],edits=[]
 for(const id of new Set([...before.keys(),...after.keys()])){
  const a=before.get(id),b=after.get(id)
  if(a?.at===b?.at&&a?.word===b?.word)continue
  if(a&&last.has(id))connections.push({from:last.get(id),word:a.word})
  edits.push({word:a?.word??b.word,from:a?.at,to:b?.at})
  if(b)last.set(id,index)
  else last.delete(id)
 }
 return {connections,edits}
}

// Omit exactly one operation. Keep every other input in its original room.
// A failed suffix is evidence about this route, not a necessity proof.
function skip(open,steps,omitted){
 const g=open()
 for(const [index,step] of steps.entries()){
  if(index===omitted)continue
  if(g.s.room!==step.room)return {at:index,reason:'different room'}
  if(!g.act(step.action))return {at:index,reason:'unavailable action'}
  if(g.won())return {finish:true}
 }
 return {at:steps.length,reason:'ending absent'}
}
export function traceRoute(name){
 const {open,actions}=plan(name)
 const g=open(),last=new Map(),steps=[]
 const lagoon=allRoutes.includes(name)
 const roomName=id=>lagoon?rooms[id].name:names[id]
 for(const [index,action] of actions.entries()){
  const room=g.s.room,pack=carried(g),before=inventoryAt(g)
  const code=action[0]==='accept'?null:g.save()
  const [verb,a]=action
  const travel=verb==='go'||(lagoon&&verb==='tap'&&Object.hasOwn(edges,a))
  if(!g.act(action))throw Error(name+' failed at step '+(index+1))
  const {connections,edits}=transfers(before,inventoryAt(g),last,index)
  const next=carried(g)
  const title=travel?'Walk '+a+' → '+roomName(g.s.room):action.join(' ')
  steps.push({room,scene:roomName(room),destination:roomName(g.s.room),action,title,travel,
   gained:unique(next,pack),spent:unique(pack,next),pack,edits,connections,code})
  if(g.won())break
 }
 if(!g.won())throw Error(name+' has no ending')
 for(const [i,step] of steps.entries())step.omit=skip(open,steps,i)
 return {name,lagoon,steps}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const dir='.local-audit/routes'
 mkdirSync(dir,{recursive:true})
 const ids=[...Array.from({length:30},(_,i)=>'village'+i),'ship',...allRoutes]
 const index=[]
 for(const name of ids){
  const route=traceRoute(name)
  const words=[...new Set(route.steps.flatMap(step=>step.edits.map(edit=>edit.word)))].sort()
  const skipped=route.steps.filter(step=>step.omit.finish).length
  index.push({name,words,steps:route.steps.length,skipped})
  writeFileSync(dir+'/'+name+'.json',JSON.stringify(route))
 }
 writeFileSync(dir+'/index.json',JSON.stringify(index))
 console.log(index.length,'routes,',index.reduce((n,r)=>n+r.steps,0),'single omissions,',
  index.reduce((n,r)=>n+r.skipped,0),'still finish')
 console.log('Open http://127.0.0.1:4197/lab/routes.html')
}
