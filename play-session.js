// Device-independent play for browser input, replay and headless tests.
// Chapters supply routes, crossings and the rules for acting on arrival.
import {advanceRecord} from './gramophone.js'
import {pickupOnArrival} from './pickup-action.js'
import {nearbyTarget} from './town-map.js'
import {center} from './town-geometry.js'

const offsets={N:-15,S:15,E:1,W:-1}
const facing={1:'right','-1':'left',15:'down','-15':'up'}

const forwardStep=Object.fromEntries(Object.entries(facing).map(([step,face])=>[face,Number(step)]))

export class PlaySession {
 constructor(state,notify=()=>{},{duration,immediate}){
  this.state=state
  this.notify=notify
  this.duration=duration
  this.immediate=immediate
  this.delay=0
  this.from=state.pos
  this.pause()
 }
 get focus(){return this.path?.target}
 get moving(){return this.delay>0}
 get position(){
  const last=center(this.from)
  return center(this.state.pos).map((v,i)=>Math.round(v+(last[i]-v)*this.delay/this.duration))
 }
 pause(){this.single=false;this.direction=null;this.path=null}
 stop(){this.pause()}
 nearby(){
  const pos=this.state.pos
  return nearbyTarget(pos,n=>this.canApproach(n),pos+forwardStep[this.face])
 }
 collectInto(from,key,confirm=false){this.take(from,{combineWith:key,confirm})}
 carry(from,to,confirm=false){this.take(from,{destination:to,confirm})}
 take(n,options={}){
  const handlers=this.pickupHandlers(n)
  this.walk(n,1,pickupOnArrival(this,this.state,n,options,handlers))
 }
 // A loose word is taken intact. Holding separates it, unless its primary
 // action belongs to a machine, in which case holding removes the part.
 target(n,verb,key,confirm=false){
  const exit=!verb&&key===undefined&&this.passage?.(n)
  if(exit)return this.exit(exit)
  if(verb==='take')return this.take(n)
  const source=this.pickup(n)
  if(verb==='hold'){
   const part=source??this.fixedPart?.(n)
   if(!part)return
   if(source&&(this.detachable?.(n)||!this.canSplitAt(n,source)))return this.take(n)
   const room=this.state.room
   return this.walk(n,1,()=>{
    if(room===this.state.room&&part===(this.pickup(n)??this.fixedPart?.(n)))
     this.splitAt(n,part)
   })
  }
  if(key===undefined)key=this.selected
  if(!verb&&key==null&&source&&!this.detachable?.(n))return this.take(n)
  const {radius,arrive}=this.interaction(n,verb,key,confirm,source)
  this.walk(n,radius,arrive)
 }
 walk(n,radius,then){
  this.stop()
  const steps=this.route(n,radius)
  if(!steps)return this.unreachable?.(n)
  this.path={steps,target:then?n:null,then}
  if(this.immediate)this.step()
 }
 get canSteer(){return !this.pending&&!this.offer}
 interactNearby(){
  if(!this.canSteer)return
  const n=this.nearby()
  if(n!==undefined)this.target(n)
  else if(this.canSwing)this.swing()
 }
 nudge(direction){
  if(!this.canSteer)return
  this.stop()
  this.single=true
  this.direction=direction
  this.turn(offsets[direction])
  if(!this.motionBlocked)this.step()
 }
 move(direction){
  if(!direction){this.direction=null;return}
  this.stop()
  this.direction=direction
  if(this.immediate)this.step()
  else this.turn(offsets[direction])
 }
 turn(delta){this.face=facing[delta]??this.face}
 step(){
  if(this.moving)return
  const s=this.state
  const delta=offsets[this.direction]
  const next=this.direction?this.keyboardStep(s.pos+delta):this.path?.steps.shift()
  if(this.single){this.direction=null;this.single=false}
  if(next!==undefined){
   this.from=s.pos
   s.pos=next
   this.delay=this.duration
   this.turn(next-this.from)
   this.onStep?.({type:'step',from:this.from,to:next,duration:this.duration})
   return true
  }else if(this.path){
   const {target,then}=this.path
   this.path=null
   this.onArrival?.(target)
   then?.()
  }
 }
 tick(dt){
  this.advanceSwing?.(dt)
  advanceRecord(this.state,dt,this.notify)
  this.updateProcesses?.(dt)
  if(this.pending)return
  // Interpolated movement starts on input and can finish several strides
  // per tick. Animated step events need one frame each, even after a stall.
  while(dt>=this.delay){
   dt-=this.delay
   this.delay=0
   if(this.motionBlocked)return
   const stepped=this.step()
   if(!this.moving)return
   if(!this.immediate){
    if(stepped)this.delay=Math.max(0,this.delay-dt)
    return
   }
  }
  this.delay-=dt
 }
}
