// Device-independent play session. Commands, walking, timing and selection
// have the same behavior for the browser, replay and headless tests.
import {advanceRecord,homophone} from './gramophone.js'
import {sweep,swingDuration,sweepEnd} from './sword-grass.js'
import {canWordcraft} from './wedding-cast.js'
import * as game from './town-engine.js'
import {pack,towing} from './town-world.js'
import {itemLabel} from './town-lines.js'
import {names,route,exits,passageAt,walkable} from './town-map.js'

const motionSounds={model:'crank',cutaway:'place',posters:'needle',throw:'unlock',shutter:'shutter',latch:'reject',recoil:'boing'}
const operation=outcome=>outcome?.operation??outcome?.verb
const actions={Press:'crank',Service:'unload',Pull:'crank',Play:'needle',Show:'select',Talk:'select',Join:'join',Mix:'mix',take:'take',Pour:'unload',Transfer:'place',use:'crank'}
function locationOf(address){
 if(address===pack)return 'in your pack'
 if(address===towing)return 'with you'
 return 'in '+names[address.split(':')[1]]
}
function duplicateMessage(world,{item,word,requested}){
 const owner=item.at.startsWith('inside:')?world.byId(Number(item.at.slice(7))):item
 const label=itemLabel(owner)
 const where=locationOf(owner.at)
 const changed=requested&&requested!==word
 const prefix=changed?requested+' became '+word+'. ':''
 if(owner!==item)return prefix+word+' is inside '+label+' '+where+'.'
 if(word!==item.word)return prefix+word+' is part of '+label+' '+where+'.'
 if(changed)return requested+' became '+word+'. It’s '+where+'.'
 return owner.at===pack?'You already have '+label+'.':label+' is already '+where+'.'
}
export class TownSession {
 constructor(state=game.start(),notify=()=>{}){
  this.state=state
  this.notify=notify
  this.cancel()
  this.delay=0
 }
 returnToPlatform(){
  this.cancel()
  this.state.departed=false
 }
 get canSwing(){return !canWordcraft(this.state)}
 swing(){
  if(!this.canSwing||this.slash||this.pending||this.offer)return false
  this.path=null
  this.selected=null
  this.slash={room:this.state.room,elapsed:0,face:this.face??'up'}
  this.notify({type:'swing',effect:'swing'})
  return true
 }
 get swingPose(){
  if(this.slash?.room===this.state.room&&this.canSwing)return {face:this.slash.face,progress:this.slash.elapsed/swingDuration}
 }
 get inventory(){
  if(this.canSwing)return []
  const s=this.state
  return s.world.all().filter(it=>it.at===pack||it.at===towing).map(item=>({
   id:item.id,word:item.word,subject:item.subject,parts:s.world.child(item)?null:game.splitParts(item),load:game.contents(s,item),selected:this.selected===item.id
  }))
 }
 get selectedWord(){return this.state.world.carried(this.selected)?.word}
 get outcomes(){return this.pending?.outcomes||[]}
 get options(){return this.outcomes.map(o=>o.key)}
 get focus(){return this.path?.target}
 pickup(n){return game.pickup(this.state,n)}
 sourceId(n){return this.pickup(n)?.id}
 source(n){return this.pickup(n)?.word}
 get controlMode(){
  if(this.pending)return 'choose'
  const item=this.state.world.carried(this.selected)
  if(item){
   if(this.state.world.child(item))return 'unpack'
   return !this.canSwing&&game.splitParts(item)?'split':'selected'
  }
  if(this.canSwing)return 'sword'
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
 cancel(){this.stop();this.selected=null;this.offer=null}
 declineOffer(){this.offer=null}
 acceptOffer(){
  const offer=this.offer
  this.offer=null
  if(!offer)return false
  if(offer.direction)this.exit(offer.direction)
  else this.perform(offer.n,offer.verb)
  return true
 }
 finish(result,n,action,duplicate){
  this.cancel()
  this.offer=result?.offer
  const effect=result===false?'reject':action
  const heard=effect==='take'&&homophone(result)?result:undefined
  this.notify({type:'result',result,n,effect,heard,reason:duplicate&&duplicateMessage(this.state.world,duplicate)})
 }
 perform(n,choice,key,verb=choice){
  const s=this.state,{ending,room}=s
  const {result,duplicate}=s.world.attempt(()=>game.interact(s,n,choice,key))
  let effect=motionSounds[result?.motion]||actions[verb]||'place'
  if(result?.record)effect='needle'
  if(room!==s.room)effect='travel'
  if(!ending&&s.ending)effect='finish'
  if(result?.lines&&ending===s.ending)effect=null
  this.finish(result,n,effect,duplicate)
 }
 decide(read,perform,confirm=false){
  const outcomes=read()
  if(!confirm&&outcomes.length<=1)return perform(outcomes[0]?.key,operation(outcomes[0]))
  this.pending={outcomes,read,perform}
  this.notify({type:'choice'})
 }
 refreshChoice(){
  if(!this.pending)return false
  const next=this.pending.read()
  if(next.length===this.outcomes.length&&next.every((o,i)=>o.key===this.outcomes[i].key&&o.label===this.outcomes[i].label&&operation(o)===operation(this.outcomes[i])))return false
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
  perform(action,operation(outcome))
 }
 select(id){
  this.stop()
  if(this.selected&&this.selected!==id)return this.combine(this.selected,id)
  this.selected=this.selected===id?null:id
  this.notify({type:'selection',effect:'select'})
 }
 combine(a,b,confirm=false){
  this.cancel()
  this.decide(()=>game.pairOutcomes(this.state,a,b),(key,verb)=>{
   const {result,duplicate}=this.state.world.attempt(()=>game.pair(this.state,a,b,key))
   this.finish(result,null,actions[verb]||'place',duplicate)
  },confirm)
 }
 separate(id=this.selected){
  if(!id||this.canSwing)return
  const s=this.state
  const effect=s.world.child(s.world.carried(id))?'unload':'split'
  const {result,duplicate}=s.world.attempt(()=>game.separate(s,id))
  this.finish(result,null,effect,duplicate)
 }
 walk(n,r,then){
  this.stop()
  const steps=route(this.state.room,this.state.pos,n,r,this.state.world)
  if(steps)this.path={steps,target:then?n:null,then}
  else this.finish(false,n)
 }
 target(n,verb,key,confirm=false){
  const s=this.state
  const path=passageAt(s.room,n)
  // A tap walks through an exit. An explicit drop always targets the
  // world, even if the dragged item was already selected.
  if(path&&!verb&&key===undefined){
   if(!game.active(s,n))return this.exit(path.d)
  }
  if(key===undefined)key=this.selected
  if(verb==='take')key=null
  verb=verb||game.defaultAction(s,n,key)
  if(verb==='walk'||!game.active(s,n)&&!key)return this.walk(n,0)
  if(verb==='take')return this.take(n)
  this.walk(n,1,()=>{
   const options=()=>key?game.worldOutcomes(s,n,key):[]
   this.decide(options,(choice,action)=>this.perform(n,choice||verb,key,action),confirm)
  })
 }
 collectInto(from,key,confirm=false){this.take(from,{combineWith:key,confirm})}
 carry(from,to,confirm=false){this.take(from,{destination:to,confirm})}
 // A world drag starts as the same pickup as a tap or hold. Only continue
 // if the exact item reached the inventory or tow slot.
 take(from,{combineWith,destination,confirm}={}){
  const s=this.state,id=this.sourceId(from)
  this.cancel()
  this.walk(from,1,()=>{
   if(id==null||this.sourceId(from)!==id)return this.finish(false,from)
   if(combineWith!=null&&!s.world.held(combineWith))return this.finish(false,from)
   const result=game.interact(s,from,'take')
   if(result!==false&&!result?.sequence){
    if(combineWith!=null&&s.world.held(id))return this.combine(id,combineWith,confirm)
    if(destination!=null&&s.world.carried(id)){
     this.notify({type:'selection'})
     return this.target(destination,null,id,confirm)
    }
   }
   this.finish(result,from,'take')
  })
 }
 exit(direction){
  const gate=exits(this.state.room).find(e=>e.d===direction)
  if(gate?.fixture)return this.target(gate.n,'use',null)
  if(gate)this.walk(gate.approach,0,()=>{
   const loop=gate.to===this.state.room
   game.travel(this.state,gate.to,gate.spawn)
   if(loop){
    this.face=({E:'right',W:'left',N:'up',S:'down'})[direction]
    this.delay=.348
    this.notify({type:'step',from:gate.approach,to:gate.spawn,wrap:gate.n,duration:this.delay})
   }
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
  this.face=({N:'up',S:'down',W:'left',E:'right'})[direction]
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
 advanceSwing(dt){
  if(this.slash){
   const cutting=this.slash.elapsed<swingDuration*sweepEnd
   this.slash.elapsed+=dt
   const pose=this.swingPose
   if(pose&&cutting){
    const tiles=sweep(this.state,pose.face,pose.progress)
    if(tiles.length)this.notify({type:'clippings',tiles,effect:'rustle'})
   }
   if(!pose||pose.progress>=1)this.slash=null
  }
 }
 tick(dt){
  this.advanceSwing(dt)
  advanceRecord(this.state,dt,this.notify)
  this.updateProcesses(dt)
  if(this.pending)return
  const s=this.state
  // Carry fractional step time across frames, without banking idle time.
  this.delay=Math.max(0,this.delay)-dt
  if(this.delay>0||this.swingPose?.progress<sweepEnd)return
  const next=this.step()
  if(next!==undefined){
   const from=s.pos,duration=.116
   s.pos=next;this.delay=Math.max(0,this.delay+duration)
   this.face=({1:'right','-1':'left',15:'down','-15':'up'})[next-from]
   this.notify({type:'step',from,to:next,duration})
  }else if(this.path){
   const {then}=this.path
   this.path=null
   then?.()
  }
 }
}
