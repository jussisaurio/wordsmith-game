// Look for a concrete way to finish after a detour. The pack guides the
// search, but only reaching the actual ending counts as a witness.
import {TownSession} from '../town-interactions.js'
import {pairChoices,choices} from '../town-engine.js'
import {sites,canPlace} from '../town-map.js'
import {checkpointRoute} from '../town-checkpoints.js'
import {encodePassword,decodePassword} from '../password.js'
import {encodeVenice,decodeVenice} from '../venice-password.js'
import {rooms,edges} from '../venice-map.js'
import {possibleJoins} from '../word-joins.js'
import {bindInventory,drive} from './town-replay.js'
import {routeFor} from './town-paths.js'
import {arrival,player,routeActions,allRoutes} from './venice-play.js'

function town(s,goal){
 const g=new TownSession(s)
 return {s:g.state,save:()=>encodePassword(g.state),pack:()=>g.inventory,
  won:()=>goal==='ship'?!!g.state.departed:!!g.state.ending,
  act(action){
   const bound=bindInventory(g.state,action)
   return !!bound&&drive(g,bound)
  },
  *edits(items){
   for(const a of items){
    if(a.parts||a.load?.amount)yield ['split',a.word]
    for(const b of items)if(a.id<b.id)
     for(const choice of pairChoices(g.state,a.id,b.id))yield ['pair',a.word,b.word,choice]
   }
  },
  *reassemble(original){
   // A split or unload can leave a part on a tile. Ask the normal world
   // interaction planner for all combinations, including ambiguous ones.
   const s=g.state,prior=original.s.objects[s.room]
   for(const [key,word] of Object.entries(s.objects[s.room])){
    if(prior[key]===word)continue
    const n=Number(key)
    for(const item of g.inventory){
     if(original.s.world.carried(item.word)?.id===item.id&&!original.s.world.child(item))continue
     for(const choice of choices(s,n,item.id))yield ['use',item.word,n,choice]
    }
   }
  },
  *targets(items){
   const s=g.state
   for(const n of Object.values(sites[s.room]))if(g.detachable(n))yield ['detach',n]
   const floor=Array.from({length:150},(_,i)=>i).find(n=>canPlace(s.room,n)&&!s.objects[s.room][n]&&n!==s.pos)
   if(floor!==undefined)for(const item of items)yield ['use',item.word,floor]
  }
 }
}

function lagoon(s){
 const runner=player(s)
 let ended=false
 return {s,save:()=>encodeVenice(s),pack:()=>s.inventory,won:()=>ended,
  act(action){
   const [verb,a,b,choice]=action
   if((verb==='split'||verb==='use'||verb==='join')&&!s.world.held(a))return false
   if(verb==='join'&&!s.world.held(b))return false
   const site=verb==='use'?b:a
   if(['tap','hold','use'].includes(verb)&&!Object.hasOwn(edges,site)&&!Object.hasOwn(rooms[s.room].sites,site))return false
   const events=runner.play(action)
   if(s.outcomes.length){
    if(!choice)return false
    events.push(s.resolve(choice))
   }
   ended=events.some(e=>e.end)
   return events.every(e=>e.ok!==false)
  },
  *edits(items){
   for(const a of items){
    if(a.parts||a.load?.amount)yield ['split',a.word]
    for(const b of items)if(a.id<b.id){
     const joins=possibleJoins(a.word,b.word,s.lex.join)
     for(const key of joins)yield ['join',a.word,b.word,key]
    }
   }
  },
  *reassemble(original,word){
   if(!original.pack().find(i=>i.word===word)?.load?.amount)return
   for(const item of s.hand)if(item.word!==word)yield ['join',word,item.word]
   for(const id of Object.keys(rooms[s.room].sites))if(s.actor(id))yield ['use',word,id]
  },
  *targets(){
   for(const [id,n] of Object.entries(rooms[s.room].sites))
    if(s.tile(n)&&s.partsOf(s.tile(n)))yield ['hold',id]
  }
 }
}

export const recoveryRoutes=[...Array.from({length:30},(_,i)=>'village'+i),'ship',...allRoutes]

export function plan(name){
 const village=/^village([0-9]|[12][0-9])$/.test(name)
 if(village||name==='ship')return {
  actions:village?routeFor(Number(name.slice(7))):checkpointRoute('ship'),
  open:code=>town(code?decodePassword(code):undefined,name)
 }
 return {actions:routeActions(name),open:code=>lagoon(code?decodeVenice(code):arrival().state)}
}

function inventory(g){
 return g.pack().map(i=>JSON.stringify([i.word,i.subject,i.load])).sort()
}
function difference(a,b){
 return a.filter(k=>!b.includes(k)).length+b.filter(k=>!a.includes(k)).length
}
function attempt(g,path){
 for(const [index,action] of path.entries()){
  if(!g.act(action))return {at:index,action,room:g.s.room}
  if(g.won())return {win:index+1}
 }
 return {at:path.length,room:g.s.room}
}
function* repairs(g,original,detour){
 const items=g.pack()
 const [verb,a,b]=detour
 const wanted=original.pack().map(i=>i.word)
 if(verb==='split')yield* g.reassemble(original,a)
 if(verb==='use')yield ['tap',b]
 if(verb==='detach'||verb==='hold'){
  for(const item of items)if(!wanted.includes(item.word))yield ['use',item.word,a]
 }
 yield* g.edits(items)
}

// Search from a reloaded password. Prefer edits reducing pack differences.
// Replay the entire repair from the same save before
// accepting it, so no intermediate reload can serve as a hidden solution.
export function recover(open,code,original,detour,suffix,depth){
 const target=inventory(original)
 const queue=[{code,path:[]}],seen=new Set([code])
 let blocked
 for(const node of queue){
  const g=open(node.code)
  const path=[...node.path,...suffix]
  const result=attempt(open(code),path)
  if(result.win)return {solution:path.slice(0,result.win),repairs:node.path.length}
  blocked??=result
  if(node.path.length>=depth)continue
  const gap=difference(target,inventory(g))
  for(const action of repairs(g,original,detour)){
   const next=open(node.code)
   if(!next.act(action))continue
   // Combining with a loose part may move the reassembled word into the
   // pack. That is useful even though the number of extra words is equal.
   const restored=action[0]==='use'&&detour[0]==='hold'&&!node.path.length
   // Two ingredients can form a different compound or container. Opening
   // it increases the number of differences before the intended rejoin.
   const unpack=action[0]==='split'&&!node.path.length&&
    !original.pack().some(item=>item.word===action[1]&&!item.load?.amount)
   if(!restored&&!unpack&&difference(target,inventory(next))>=gap)continue
   const key=next.save()
   if(seen.has(key))continue
   seen.add(key)
   queue.push({code:key,path:[...node.path,action]})
  }
 }
 return {blocked,positions:seen.size}
}

// When a split yields several ingredients, try using one in a different
// recipe. Keep the second operation in the same live session as the first.
function* detours(open,start,items,g,chain){
 const before=inventory(g)
 for(const action of [...g.edits(items),...g.targets(items)]){
  const changed=open(start)
  if(!changed.act(action)||!difference(inventory(changed),before))continue
  yield {actions:[action],changed}
  if(!chain||action[0]!=='split')continue
  const fresh=changed.pack().filter(i=>!items.some(b=>i.word===b.word))
  for(const join of changed.edits(changed.pack())){
   if(!['pair','join'].includes(join[0])||!fresh.some(i=>join.slice(1,3).includes(i.word)))continue
   const crafted=open(start)
   if(crafted.act(action)&&crafted.act(join)&&difference(inventory(crafted),before))
    yield {actions:[action,join],changed:crafted}
  }
 }
}

export function audit(name,{depth=2,limit=Infinity,chain=true}={}){
 const {open,actions}=plan(name)
 const g=open(),cases=[],seen=new Set()
 const baseline=attempt(open(),actions)
 if(!baseline.win)throw Error('Broken baseline '+name+' '+JSON.stringify(baseline))
 for(const [index,step] of actions.entries()){
  // A pending travel offer cannot be saved as an open conversation.
  if(step[0]!=='accept'&&cases.length<limit){
   const start=g.save()
   for(const {actions:detour,changed} of detours(open,start,g.pack(),g,chain)){
    const key=JSON.stringify([g.s.room,inventory(g),detour])
    if(seen.has(key))continue
    seen.add(key)
    const code=changed.save()
    const result=recover(open,code,g,detour[0],actions.slice(index),depth)
    cases.push({name,index,room:g.s.room,start,detour,code,...result})
    if(cases.length>=limit)break
   }
  }
  if(!g.act(step))throw Error('Route diverged at '+index)
  if(g.won())break
 }
 return cases
}

export function reproduce(row,depth=2){
 const {open,actions}=plan(row.name)
 const original=open()
 if(!Number.isInteger(row.index)||row.index<0||row.index>=actions.length)throw Error('Invalid step')
 for(const action of actions.slice(0,row.index))
  if(!original.act(action))throw Error('Prefix diverged')
 if(original.save()!==row.start)throw Error('Starting position changed')
 const g=open(row.start)
 for(const action of row.detour)if(!g.act(action))throw Error('Detour rejected')
 if(g.save()!==row.code)throw Error('Detour changed')
 if(row.solution){
  const result=attempt(open(row.code),row.solution)
  if(!result.win)throw Error('Recovery no longer finishes at '+JSON.stringify(result))
  return result
 }
 return recover(open,row.code,original,row.detour[0],actions.slice(row.index),depth)
}
