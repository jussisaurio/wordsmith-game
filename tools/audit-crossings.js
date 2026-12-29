// Optional differential audit for refactors. Generate a baseline before changing
// code. A difference needs human review. Snapshots are never test expectations.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {rooms,edges} from '../venice-map.js'
import {Venice} from '../venice-engine.js'
import {encodeVenice} from '../venice-password.js'
import {crossings,crossing,replay,player} from './venice-play.js'

const {values}=parseArgs({options:{save:{type:'string'},compare:{type:'string'}}})
if(values.save&&values.compare)throw Error('Choose --save NAME or --compare NAME')
const name=values.save??values.compare
if(name!==undefined&&!/^[a-z0-9_-]+$/i.test(name))throw Error('Use an alphanumeric snapshot name')
const dir='.local-audit/crossings',path=dir+'/'+name+'.json'
const prior=values.compare?new Map(JSON.parse(readFileSync(path,'utf8'))):null
const digest=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex').slice(0,24)
const results=new Map(),seen=new Map()
let tested=0,steps=0,changed=0,runs=0
function record(key,value,before){
 const hash=digest(value)
 results.set(key,hash)
 if(!prior)return
 if(prior.get(key)!==hash){
  changed++
  if(changed<=6)console.error(prior.has(key)?'Changed':'New',key,'\n  ?venice=1#password='+encodeVenice(new Venice(before)))
 }
 prior.delete(key)
}

function probe(s){
 const actions=[]
 for(const id of Object.keys(rooms[s.room].sites)){
  actions.push(['tap',id],['hold',id],...s.hand.map(item=>['use',item.word,id]))
 }
 for(const dir in edges)if(rooms[s.room][dir])actions.push(['tap',dir])
 return actions
}

for(const variant of crossings()){
 const route=Object.values(variant).join('-')
 runs++
 replay(crossing(variant).actions,({index,before,state,events,action})=>{
  steps++
  const step=route+'/'+(index+1)+' '+before.room
  const key=digest(before),first=seen.get(key)
  record(step+' → '+action.join(' '),[first,events,state.save()],before)
  if(first)return
  seen.set(key,step)
  const s=new Venice(before)
  const sites=Object.entries(rooms[s.room].sites).map(([id,n])=>[id,s.label(n),s.active(id),s.actor(id),s.walkable(n)])
  record(step+' · layout',[s.reminder,s.inventory,sites],before)
  for(const candidate of probe(s)){
   const runner=player(new Venice(before))
   const result=runner.play(candidate)
   record(step+' · '+candidate.join(' '),[result,runner.state.save()],before)
   tested++
  }
 })
}
console.log(runs,'crossings,',steps,'steps,',seen.size,'distinct positions,',tested,'extra interactions')
if(values.save){
 mkdirSync(dir,{recursive:true})
 writeFileSync(path,JSON.stringify([...results]),{flag:'wx'})
 console.log('Saved',path)
}
if(prior){
 for(const key of [...prior.keys()].slice(0,6))console.error('Removed',key)
 console.log(changed,'changed or new,',prior.size,'removed')
 if(changed||prior.size)process.exitCode=1
}
