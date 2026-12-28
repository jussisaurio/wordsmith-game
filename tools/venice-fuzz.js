// Take a real playthrough partway, then wander, craft, drop, retry and undo.
// Passwords are checked on both accepted and rejected inputs. A failure includes
// the password at the start of the detour and the exact history to replay.
import {isDeepStrictEqual,parseArgs} from 'node:util'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {pack} from '../town-world.js'
import {Venice} from '../venice-engine.js'
import {encodeVenice,decodeVenice} from '../venice-password.js'
import {ChapterSession} from '../chapter-session.js'
import {rooms,edges,looseFloor} from '../venice-map.js'
import {crossings,crossing,replay} from './venice-play.js'
import {visits,parcel} from './venice-visits.js'

function starts(){
 const states=new Map()
 const paths=[...crossings()].map(v=>crossing(v).actions)
 paths.push(visits(),...['post','hand','share'].map(parcel))
 for(const actions of paths)replay(actions,({before})=>{
  const code=encodeVenice(new Venice(before))
  if(!states.has(code))states.set(code,before)
 })
 return [...states]
}

function random(seed){
 let x=seed>>>0
 return n=>{
  x=(Math.imul(x,1664525)+1013904223)>>>0
  return Math.floor(x*n/4294967296)
 }
}
function nextAction(s,rand){
 const pick=arr=>arr[rand(arr.length)]
 if(s.outcomes.length)return ['resolve',pick(s.outcomes).key]
 const roll=rand(100),hand=s.hand
 if(roll<6&&s.history.length)return ['undo']
 if(roll<20&&hand.length){
  const valid=hand.filter(i=>s.partsOf(i))
  if(valid.length)return ['split',pick(valid).word]
 }
 if(roll<35&&hand.length>=2){
  const a=pick(hand)
  const other=hand.filter(b=>a!==b)
  const legal=other.filter(b=>s.lex.join(a.word,b.word)||s.lex.join(b.word,a.word))
  return ['join',a.word,pick(legal.length?legal:other).word]
 }
 const room=rooms[s.room]
 const gates=Object.keys(edges).filter(d=>room[d])
 if(roll>=80&&gates.length)return ['tap',edges[pick(gates)]]
 const items=s.world.all().filter(i=>i.at.startsWith('tile:'+s.room+':')).map(i=>+i.at.split(':').at(-1))
 const sites=Object.values(room.sites).filter(n=>s.site(n))
 const target=pick(items.length&&rand(2)?items:sites.length?sites:[s.pos])
 if(!hand.length||roll>=65)return [rand(4)?'tap':'hold',target]
 let n=target
 if(roll<43){
  for(let i=0;i<16;i++){
   const candidate=60+rand(75)
   if(looseFloor(s.room,candidate)){n=candidate;break}
  }
 }
 return ['use',n,pick(hand).word]
}

function runner(s){
 const events=[]
 const session=new ChapterSession(s,e=>events.push(e))
 const key=word=>{
  const item=s.world.held(word)
  if(!item)throw Error('Missing '+word)
  return item.id
 }
 return ([verb,a,b])=>{
  events.length=0
  switch(verb){
   case 'join':session.combine(key(a),key(b));break
   case 'split':session.separate(key(a));break
   case 'resolve':events.push(s.resolve(a));break
   case 'undo':session.action('undo');break
   case 'use':case 'hold':case 'tap':
    session.target(a,verb==='hold'?'hold':'',verb==='use'?key(b):null)
    session.tick(5)
    break
   default:throw Error('Unknown action '+verb)
  }
  for(let page;(page=s.nextScene());)events.push(page)
  return events
 }
}
export function checkVenice(s){
 if(!s.walkable(s.pos))throw Error('Occupied position')
 const all=s.world.all()
 if(new Set(s.hand.map(i=>i.word)).size!==s.hand.length)throw Error('Duplicate word in pack')
 for(const item of all){
  if(item.at!==pack&&s.world.at(item.at)!==item)throw Error('Overlapping objects')
 }
 const code=encodeVenice(s),loaded=decodeVenice(code)
 if(!loaded)throw Error('Rejected password')
 if(!isDeepStrictEqual(loaded.save(),s.save()))throw Error('Password changed state')
 return loaded
}
function run(code,state,generate,steps,stats){
 const s=new Venice(state),play=runner(s),actions=[]
 let resumed=decodeVenice(code)
 for(let i=0;i<steps;i++){
  const action=generate(s,i)
  actions.push(action)
  if(stats){
   stats.rooms.add(s.room)
   stats.actions++
   stats.inputs[action[0]]=(stats.inputs[action[0]]??0)+1
  }
  try{
   const events=play(action)
   if(events.some(e=>e.end)&&!(s.flags.repaired&&s.flags.landed&&s.flags.abdicated))
    throw Error('Finished without crew or repairs')
   // A valid snapshot can still lose information that changes the next
   // action. Replay it on the previous reload, including rejected attempts.
   // An open choice and the undo stack intentionally belong to the session.
   if(action[0]!=='undo'&&action[0]!=='resolve'){
    const observed=runner(resumed)(action)
    if(!isDeepStrictEqual(observed,events))throw Error('Resuming changed feedback')
    if(!isDeepStrictEqual(resumed.save(),s.save()))throw Error('Resuming changed the next state')
    if(stats)stats.resumed++
   }
   resumed=checkVenice(s)
   if(stats&&events[0]?.ok)stats.accepted++
   if(events.some(e=>e.end))break
  }catch(error){
   return {message:error.message,code,actions,room:s.room,flags:s.flags}
  }
 }
}
export function repeat({code,actions}){
 const s=decodeVenice(code)
 if(!s)throw Error('Invalid starting password')
 return run(code,s.save(),(_,i)=>actions[i],actions.length)
}
function fuzzVenice({seed=942,runs=100,steps=50}={}){
 const rand=random(seed),states=starts()
 const stats={seed,runs,steps,starts:states.length,actions:0,accepted:0,resumed:0,rooms:new Set(),inputs:{}}
 const failures=new Map()
 for(let n=0;n<runs;n++){
  const [code,start]=states[rand(states.length)]
  const issue=run(code,start,s=>nextAction(s,rand),steps,stats)
  if(!issue)continue
  const key=issue.message+' / '+issue.room+' / '+issue.actions.at(-1)[0]
  const prior=failures.get(key)
  if(prior)prior.count++
  if(!prior||prior.actions.length>issue.actions.length)failures.set(key,{...issue,count:prior?.count??1})
 }
 return {...stats,rooms:[...stats.rooms].sort(),findings:[...failures.values()]}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const {values}=parseArgs({options:{seed:{type:'string'},runs:{type:'string'},steps:{type:'string'},replay:{type:'string'}}})
 if(values.replay){
  const report=JSON.parse(readFileSync(values.replay,'utf8'))
  const issues=(report.findings??[report]).map(repeat).filter(Boolean)
  console.log(JSON.stringify(issues))
  if(issues.length)process.exitCode=1
 }else{
  const args={}
  for(const [key,value] of Object.entries(values)){
   args[key]=Number(value)
   if(!Number.isSafeInteger(args[key])||args[key]<(key==='seed'?0:1))throw Error('Invalid '+key)
  }
  const report=fuzzVenice(args)
  console.log(JSON.stringify(report))
  if(report.findings.length)process.exitCode=1
 }
}
