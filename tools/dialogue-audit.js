// Branch real inputs from reachable positions. Keep the route and speaker order
// alongside the exchange, so a reviewer can reproduce what the player knew.
import {cutscenes,filmLines} from './cutscene-audit.js'
import {veniceScripts} from './venice-dialogue.js'
import {dialogueChanges} from './dialogue-changes.js'
import {railProbes} from "./rail-probes.js"
import {villageProbes} from "./village-probes.js"
import {checkpoint,checkpoints,checkpointRoute} from '../town-checkpoints.js'
import {TownSession} from '../town-interactions.js'
import {passengers} from '../rail-story.js'
import {topics,reception} from '../town-conversations.js'
import {isSpeaker,replies} from '../town-lines.js'
import {encodePassword,decodePassword} from '../password.js'
import {drive,bindInventory} from './town-replay.js'
import {cloakRoute,routeFor} from './town-paths.js'

const args=process.argv.slice(2)
const reviewer=args.includes('--capture')?(await import('./review-capture.js')).capture():null
const filter=args.find(a=>!a.startsWith('--'))?.toLowerCase()
const seen=new Set(),issues=new Set(),voices=new Set(),responses=new Map()
const heard=new Set(),missed=new Set()
let count=0
const path=actions=>actions.map(a=>a.join(' ')).join(' → ')
function branch(name,code,actions,required=false){
 const transcript=[]
 let input,reply
 const g=new TownSession(decodePassword(code),event=>{
  if(event.result?.lines)reply=event.result
 })
 for(const [index,action] of actions.entries()){
  input=action
  if(input[0]!=='accept')g.declineOffer()
  reply=null
  const packBefore=g.state.bag.slice(),itemsBefore=g.state.world.all()
  const before=reviewer&&encodePassword(g.state)
  const bound=bindInventory(g.state,input)
  if(!bound||!drive(g,bound)){
   const error=name+' '+path(actions)+' at '+input
   if(required)throw Error(error)
   missed.add(error)
   return
  }
  if(!reply)continue
  const route=name+' → '+path(actions.slice(0,index+1))
  const changes=dialogueChanges(packBefore,g.state.bag,reply,{before:itemsBefore,after:g.state.world})
  if(changes.invalid)issues.add(route+' — '+reply.id+' mismatched handoff '+changes.summary)
  reviewer?.collect(g.state,before,reply,route,[...transcript],changes)
  count++
  voices.add(reply.id)
  const {id,lines,offer}=reply
  for(const line of lines)heard.add(line)
  if(!reply.speaker||!lines.length||lines.some(l=>!l||/\b(undefined|null)\b/.test(l)))
   issues.add(name+' '+path(actions)+' invalid speech')
  const key=JSON.stringify([name,g.state.room,id,lines])
  const prior=responses.get(key)
  if(prior&&prior.choice!==!!offer)issues.add(prior.route+' vs '+name+' '+path(actions)+' inconsistent choices')
  responses.set(key,{choice:!!offer,route:name+' '+path(actions)})
  const buttons=offer?' ['+offer.label+' / '+offer.decline+']':''
  transcript.push((reply.actors?lines.map((l,i)=>reply.actors[i].id+'  '+l).join(' / '):id+'  '+lines.join(' / '))+buttons+(changes.summary?' ['+changes.summary+']':''))
 }
 if(!transcript.length)return
 const body=transcript.join('\n  ')
 const label=name+' → '+path(actions)
 if(filter&&!(label+' '+body).toLowerCase().includes(filter))return
 if(!args.includes('--all')&&seen.has(body))return
 seen.add(body)
 if(!args.includes('--check'))console.log(label+'\n  '+body+'\n')
}

function inspect(name,s){
 if(s.departed)return
 const code=encodePassword(s)
 const targets=Object.keys(s.sites[s.room])
 for(const id of targets){
  const tap=['tap',id]
  branch(name,code,[tap])
  if(!isSpeaker(id))continue
  branch(name,code,[tap,tap,tap])
  for(const other of targets.filter(key=>key!==id&&isSpeaker(key)))
   branch(name,code,[['tap',other],tap])
  for(const word of s.bag)branch(name,code,[['use',word,id],tap])
 }
}
inspect('start',new TownSession().state)
for(const name of checkpoints)inspect(name,checkpoint(name))
// Adjacent rooms also need to work when revisited in a different story phase.
for(const [name,dirs] of [['start','WS'],['start','SE'],['square','WNESE'],['loop','WS'],['colour','WS']]){
 const g=new TownSession(name==='start'?undefined:checkpoint(name))
 const steps=[]
 for(const dir of dirs){
  const step=['go',dir]
  if(!drive(g,step))throw Error(name+' '+dir)
  steps.push(step)
  inspect(name+' → '+path(steps),g.state)
 }
}
// Probe NPCs while carrying actual ingredients and after changes that have
// no named checkpoint. A branch always starts on a copy of the live route.
for(const [route,inputs] of [['ship',checkpointRoute('ship')],['flywheel',routeFor(0)]]){
 const g=new TownSession()
 for(const [i,input] of inputs.entries()){
  const action=bindInventory(g.state,input)
  if(!action||!drive(g,action))throw Error(route+' '+i)
  const s=g.state
  if(s.departed||g.offer)continue
  const label=route+' step '+(i+1)+' '+s.room
  const snapshot=encodePassword(s)
  for(const id of Object.keys(s.sites[s.room]).filter(isSpeaker)){
   branch(label,snapshot,[['tap',id]])
   for(const word of s.bag)branch(label,snapshot,[['use',word,id]])
  }
 }
}
// Either hotel first, and either owner skipped. An early handover must work
// without either introduction. Try both conversations again after the swap.
const trip=[['go','E'],['go','E']]
const back=[['go','W'],['go','W']]
const nell=['tap','nell'],ned=['tap','ned']
const bar=encodePassword(checkpoint('bar'))
for(const before of [[],[nell],[...trip,ned,...back],[nell,...trip,ned,...back],[...trip,ned,...back,nell]]){
 for(const after of [[],[nell]]){
  branch('bar',bar,[...before,...cloakRoute(),...after,...trip,ned],true)
 }
}
railProbes(branch)
villageProbes(branch)
const scripts=veniceScripts()
console.error(scripts.length+' Venice script cards checked statically. Route and frame coverage pending.')
for(const {card,example} of scripts){
 const {script,id,speaker,lines}=card
 reviewer?.venice(card,example)
 count++
 voices.add(id)
 const label=example.route
 const body=id+' ('+speaker+')  '+lines.join(' / ')
 if(filter&&!(label+' '+body).toLowerCase().includes(filter))continue
 const key=args.includes('--all')?label:script
 if(seen.has(key))continue
 seen.add(key)
 if(!args.includes('--check'))console.log(label+'\n  '+body+'\n')
}
const films=cutscenes()
let pages=0
for(const scene of films){
 const lines=filmLines(scene)
 reviewer?.film(scene,lines)
 pages+=lines.length
 const body=lines.map(({index,id,speaker,line})=>{
  voices.add(id)
  return (index+1)+' · '+id+' ('+speaker+')  '+line
 }).join('\n  ')
 const label='cutscene → '+scene.name
 if(!lines.length||filter&&!(label+' '+body).toLowerCase().includes(filter))continue
 seen.add(label)
 if(!args.includes('--check')){
  console.log(label+'\n  '+body+'\n')
 }
}
console.error(pages+' spoken cutscene pages across '+films.length+' sequences (including silent transitions).')
console.error(count+' exchanges across '+voices.size+' voices, '+seen.size+' distinct matching transcripts. Semantic review required.')
for(const issue of issues)console.error(issue)
if(issues.size||!seen.size)process.exitCode=1
const unvisited=[]
function coverage(value,key){
 if(typeof value?.text==='string'){
  coverage(value.text,key)
  value.after?.forEach(([,text],i)=>coverage(text,key+'.after.'+i))
 }else if(typeof value==='string'){
  if(!heard.has(value))unvisited.push(key+' — '+value)
 }else if(value&&typeof value==='object'){
  for(const [field,child] of Object.entries(value)){
   if(!['voice','room','word','site'].includes(field))coverage(child,key+'.'+field)
  }
 }
}
for(const [key,value] of Object.entries({topics,reception,passengers,replies}))coverage(value,key)
reviewer?.finish(unvisited,missed)
console.error(missed.size+' incomplete Village/Junction routes, '+unvisited.length+' unobserved Village/Junction static dialogue entries. Use --gaps to list.')
if(args.includes('--gaps'))for(const gap of [...missed,...unvisited]){
 if(!filter||gap.toLowerCase().includes(filter))console.error(gap)
}
