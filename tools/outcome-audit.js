// Synthetic contract probe. Isolate proposals from travel and source scarcity.
// Recreate the same snapshot for every alternative, never commit two choices
// against the same starting items.
import {pathToFileURL} from 'node:url'
import {auditVeniceWords} from './venice-audit.js'
import {runWordFuzz} from './word-fuzz.js'
import {start,pickup,worldOutcomes,interact,travel,pairOutcomes,pair} from '../town-engine.js'
import {pack} from '../town-world.js'
import {sites} from '../town-map.js'
import {stationWords} from '../gramophone.js'
import {veniceAside} from '../venice-asides.js'
import {inspectionAside} from '../town-lines.js'
import {results} from '../town-results.js'
import {props} from '../town-catalog.js'

export function auditOutcomes(words=[...new Set([...runWordFuzz({dict:[]}).words,...stationWords])]){
 const report={fixtures:0,inventory:0,pickups:0,ambiguous:0,failures:[]}
 const portable=words.filter(w=>props(w).portable)
 function probe(group,location,inputs,preview,commit){
  const fresh=()=>{
   const s=start()
   if(location)travel(s,location.room,s.pos)
   // Preserve the starting exposure when probing a slide held in the pack.
   const stock=s.world.all()
   const edits=inputs.map(w=>[w,pack,null,stock.find(item=>item.word===w)?.subject])
   if(!s.world.apply(edits))throw Error('Invalid audit setup '+inputs)
   return s
  }
  const s=fresh()
  const before=s.world.all()
  const choices=preview(s)
  if(before.length!==s.world.all().length||s.world.all().some((it,i)=>it!==before[i]))
   report.failures.push({location,inputs,reason:'preview mutated ownership'})
  if(choices.length>1){
   report.ambiguous++
   const trial=fresh(),snapshot=trial.world.all()
   if(commit(trial,undefined)!==false||trial.world.all().some((it,i)=>snapshot[i]!==it)||trial.world.all().length!==snapshot.length)
    report.failures.push({location,inputs,reason:'implicit choice changed state'})
  }
  if(group==='inventory'&&JSON.stringify(choices)!==JSON.stringify(pairOutcomes(s,...inputs.slice().reverse())))
   report.failures.push({location,inputs,reason:'inventory order changed the possible results'})
  if(location){
   const n=sites[location.room][location.fixture],item=pickup(s,n)
   if(item){
    report.pickups++
    if(interact(s,n,'take')===false||!s.world.carried(item.id))
     report.failures.push({location,inputs,reason:'advertised pickup did not deliver the same instance'})
   }
  }
  for(const {key} of choices){
   report[group]++
   if(commit(fresh(),key)===false)report.failures.push({location,inputs,key,reason:'rejected after preview'})
  }
 }
 for(const word of portable){
  for(const [room,points] of Object.entries(sites)){
   for(const [fixture,n] of Object.entries(points)){
    probe('fixtures',{room,fixture},[word],s=>worldOutcomes(s,n,word),(s,key)=>interact(s,n,key,word))
   }
  }
  for(const other of portable){
   if(other===word)continue
   probe('inventory',null,[word,other],s=>pairOutcomes(s,word,other),(s,key)=>pair(s,word,other,key))
  }
 }
 return report
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const {fixtures,inventory,pickups,ambiguous,failures}=auditOutcomes()
 console.log('Checked',fixtures,'fixture actions and',inventory,'inventory actions,',pickups,'pickups and',ambiguous,'ambiguous choices.',failures.length,'failures.')
 const venice=auditVeniceWords()
 console.log('Venice vocabulary —',venice.forms.size,'distinct forms,',venice.words.size,'spellings,',venice.joins,'joins,',venice.failures.length,'failures.')
 const town=new Set([...results,...stationWords,...runWordFuzz({dict:[]}).words])
 const issues=[...failures,...venice.failures]
 for(const [words,describe] of [[town,inspectionAside],[venice.words,veniceAside]]){
  for(const word of words){
   const line=describe({word})
   if(!line?.trim()||/[{}]|undefined/.test(line))issues.push({word,reason:'Missing or broken item aside'})
  }
 }
 console.log('Checked item asides for',town.size,'town and station words and',venice.words.size,'Venice spellings.')
 if(issues.length){console.error(issues.slice(0,20));process.exitCode=1}
}
