import {PlaySession} from './play-session.js'
import {edge,spot} from './venice-map.js'

const rejected=n=>({ok:false,text:'',effect:'reject',n})
export class ChapterSession extends PlaySession {
 constructor(state,emit){
  super(state,emit,{duration:.106,immediate:true})
  this.face='up'
 }
 route(n,radius){return this.state.route(n,radius)}
 get selected(){return this.state.selected}
 fixedPart(n){return this.state.detachable(n)}
 canSplitAt(n,item){return !!this.state.partsOf(item)}
 splitAt(n,item){this.notify({...this.state.splitAt(n,item),n})}
 passage(n){return edge(this.state.room,n)?n:undefined}
 exit(n){this.walk(n,0,()=>this.finish(n,null))}
 interaction(n,verb,key,confirm,source){
  return {radius:key!=null?1:0,arrive:()=>this.finish(n,key,source?.id)}
 }
 pickupHandlers(n){
  const finish=result=>this.notify(result?{...result,n}:rejected(n))
  return {take:()=>this.state.visit(n,null),carrying:finish,finish}
 }
 select(id){this.stop();this.notify(this.state.choose(id))}
 separate(key=this.state.selected){this.stop();this.notify(this.state.split(this.state.world.held(key)))}
 combine(a,b){
  this.stop()
  this.notify(this.state.combine(this.state.world.held(a),this.state.world.held(b)))
 }
 action(key){this.stop();this.notify(this.state.action(key))}
 pickup(n){return this.state.freeSource(n)?this.state.tile(n):undefined}
 canApproach(n){return this.state.site(n)||this.state.tile(n)}
 get canSteer(){return super.canSteer&&!this.state.pending&&!this.state.flags.boarded}
 keyboardStep(next){
  const s=this.state
  if(s.flags?.boarded){this.stop();this.notify(s.visit(-1,null));return}
  if(edge(s.room,next)||s.isPassage?.(next)){this.stop();this.finish(next);return}
  if(s.walkable(next))return next
  this.turn(next-s.pos)
  this.stop()
 }
 onStep(){
  const result=this.state.onStep?.()
  if(result)this.notify(result)
 }
 onArrival(n){
  const s=this.state
  if(spot(s.room,n))this.face=n<s.pos-2?'up':n>s.pos+2?'down':n<s.pos?'left':'right'
 }
 finish(n,key,id){
  const s=this.state
  const item=key==null?null:s.world.held(key)
  if((key!=null&&!item)||id!==this.pickup(n)?.id)return this.notify(rejected(n))
  this.notify({...s.visit(n,item),n})
 }
}
