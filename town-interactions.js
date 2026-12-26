// Device-independent play session. Commands, walking, timing and selection
// have the same behavior for the browser, replay and headless tests.
import {advanceRecord,homophone} from './gramophone.js'
import * as game from './town-engine.js'
import {pack,towing} from './town-world.js'
import {route,exits,passageAt,walkable} from './town-map.js'

const actions={Play:'needle',Unlock:'unlock',Show:'select',Talk:'select',Join:'join',Mix:'mix',take:'take',Pour:'unload',Transfer:'place',use:'crank'}
export class TownSession {
 constructor(state=game.start(),notify=()=>{}){
  this.state=state
  this.notify=notify
  this.cancel()
  this.delay=0
 }
 get inventory(){
  const s=this.state
  return s.world.all().filter(it=>it.at===pack||it.at===towing).map(item=>({
   id:item.id,word:item.word,parts:s.world.child(item)?null:game.splitParts(item),load:game.contents(s,item),selected:this.selected===item.id
  }))
 }
 get selectedWord(){return this.state.world.carried(this.selected)?.word}
 get outcomes(){return this.pending?.outcomes||[]}
 get options(){return this.outcomes.map(o=>o.key)}
 get focus(){return this.path?.target}
 sourceId(n){return game.pickupId(this.state,n)}
 source(n){return game.pickupWord(this.state,n)}
 get controlMode(){
  if(this.pending)return 'choose'
  const item=this.state.world.carried(this.selected)
  if(item){
   if(this.state.world.child(item))return 'unpack'
   return game.splitParts(item)?'split':'selected'
  }
  if(this.inventory.length)return 'carrying'
  return 'explore'
 }
 detachable(n){
  return !!this.source(n)&&game.defaultAction(this.state,n)!=='take'
 }
 pause(){this.direction=null;this.path=null}
 stop(){
  this.pause()
  if(this.pending){
   this.pending=null
   this.notify({type:'cancelChoice'})
  }
 }
 cancel(){this.stop();this.selected=null}
 finish(result,n,action){
  this.cancel()
  const effect=result===false?'reject':action
  const heard=effect==='take'&&homophone(result)?result:undefined
  this.notify({type:'result',result,n,effect,heard})
 }
 perform(n,choice,key,verb=choice){
  const s=this.state,{ending,room}=s
  const result=game.interact(s,n,choice,key)
  let effect=actions[verb]||'place'
  if(result?.record)effect='needle'
  if(result?.unlocked)effect='unlock'
  if(room!==s.room)effect='travel'
  if(!ending&&s.ending)effect='finish'
  if(result?.lines&&ending===s.ending)effect=null
  this.finish(result,n,effect)
 }
 decide(read,perform){
  const outcomes=read()
  if(outcomes.length<=1)return perform(outcomes[0]?.key,outcomes[0]?.verb)
  this.pending={outcomes,read,perform}
  this.notify({type:'choice'})
 }
 refreshChoice(){
  if(!this.pending)return false
  const next=this.pending.read()
  if(next.length===this.outcomes.length&&next.every((o,i)=>o.key===this.outcomes[i].key&&o.label===this.outcomes[i].label))return false
  // A changing target must never silently choose the remaining option.
  if(!next.length)this.cancel()
  else{
   this.pending.outcomes=next
   this.notify({type:'choice'})
  }
  return true
 }
 resolve(action){
  if(this.refreshChoice())return
  const outcome=this.outcomes.find(o=>o.key===action)
  if(!outcome)return
  const {perform}=this.pending
  this.pending=null
  perform(action,outcome.verb)
 }
 select(id){
  this.stop()
  if(this.selected&&this.selected!==id)return this.combine(this.selected,id)
  this.selected=this.selected===id?null:id
  this.notify({type:'selection',effect:'select'})
 }
 combine(a,b){
  this.cancel()
  this.decide(()=>game.pairOutcomes(this.state,a,b),(key,verb)=>this.finish(game.pair(this.state,a,b,key),null,actions[verb]||'place'))
 }
 separate(id=this.selected){
  if(!id)return
  const s=this.state
  const effect=s.world.child(s.world.carried(id))?'unload':'split'
  this.finish(game.separate(s,id),null,effect)
 }
 walk(n,r,then){
  this.stop()
  const steps=route(this.state.room,this.state.pos,n,r,this.state.world)
  if(steps)this.path={steps,target:then?n:null,then}
  else this.finish(false,n)
 }
 target(n,verb,key=this.selected){
  const s=this.state
  const path=passageAt(s.room,n)
  if(path&&!verb&&key===this.selected&&!game.active(s,n))return this.exit(path.d)
  if(verb==='take')key=null
  verb=verb||game.defaultAction(s,n,key)
  const pickup=verb==='take'?this.sourceId(n):null
  if(verb==='walk'||!game.active(s,n)&&!key)return this.walk(n,0)
  this.walk(n,1,()=>{
   if(verb==='take'&&pickup!==this.sourceId(n))return this.finish(false,n)
   const options=()=>key?game.worldOutcomes(s,n,key):[]
   this.decide(options,(choice,action)=>this.perform(n,choice||verb,key,action))
  })
 }
 collectInto(from,key){
  const s=this.state,id=game.pickupId(s,from)
  this.cancel()
  this.walk(from,1,()=>{
   if(!id||game.pickupId(s,from)!==id||!s.world.held(key))return this.finish(false,from)
   const result=game.interact(s,from,'take')
   if(!s.world.held(id))return this.finish(result,from)
   this.combine(id,key)
  })
 }
 carry(from,to){
  const s=this.state,id=game.pickupId(s,from)
  this.cancel()
  this.walk(from,1,()=>{
   if(!id||game.pickupId(s,from)!==id)return this.finish(false,from)
   const result=game.interact(s,from,'take')
   if(!s.world.carried(id))return this.finish(result,from)
   this.notify({type:'selection'})
   this.target(to,null,id)
  })
 }
 exit(direction){
  const gate=exits(this.state.room).find(e=>e.d===direction)
  if(gate?.fixture)return this.target(gate.n,'use',null)
  if(gate)this.walk(gate.approach,0,()=>{
   game.travel(this.state,gate.to,gate.spawn)
   this.finish('',null,'travel')
  })
 }
 nearby(){
  const s=this.state
  return [s.pos,s.pos-15,s.pos+1,s.pos+15,s.pos-1].find(n=>game.active(s,n)&&game.defaultAction(s,n,this.selected)!=='walk')
 }
 move(direction){
  if(!direction){this.direction=null;return}
  this.stop();this.direction=direction
 }
 step(){
  const s=this.state
  if(!this.direction)return this.path?.steps.shift()
  const gate=exits(s.room).find(e=>!e.fixture&&e.d===this.direction&&e.approach===s.pos)
  if(gate){this.exit(gate.d);return}
  const dest=s.pos+({N:-15,S:15,E:1,W:-1})[this.direction]
  if(!walkable(s.world,s.room,dest))return
  const path=passageAt(s.room,dest)
  if(path?.d===this.direction){this.exit(path.d);return this.path?.steps.shift()}
  return dest
 }
 updateProcesses(dt){
  const s=this.state
  const {awake}=s
  game.advance(s,dt,event=>{
   this.refreshChoice()
   this.notify(event)
  })
  if(!awake&&s.awake)this.notify({type:'process',effect:'wake'})
 }
 tick(dt){
  advanceRecord(this.state,dt,this.notify)
  this.updateProcesses(dt)
  if(this.pending)return
  const s=this.state
  this.delay-=dt
  if(this.delay>0)return
  const next=this.step()
  if(next!==undefined){
   const from=s.pos
   s.pos=next;this.delay=.116
   this.notify({type:'step',from,to:next})
  }else if(this.path){
   const {then}=this.path
   this.path=null
   then?.()
  }
 }
}
