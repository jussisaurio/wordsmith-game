import {pack} from './town-world.js'
import {plan,result} from './town-interaction-plans.js'

// Each record can play in either direction. Only props on the platform are
// owned words. The three illustrations on the demonstration disc are not.
export const demonstration=[['HARE','HAIR'],['LEEK','LEAK'],['KNIGHT','NIGHT']]
export const stationWords=['QUAY','KEY']
const pairs=[...demonstration,stationWords,['FLOWER','FLOUR']]
const reverse=new Map(pairs.flatMap(([a,b])=>[[a,b],[b,a]]))
export const homophone=word=>reverse.get(word)
function playRecord(s,pair){
 s.record={pair,time:0,side:0}
}
export function transcribe({s,held}){
 if(!held)return plan(s,'Play',null,()=>{
  const index=s.recordIndex??0
  playRecord(s,demonstration[index])
  s.recordIndex=(index+1)%demonstration.length
  return {record:true}
 })
 const next=homophone(held.word)
 if(!next||s.world.child(held))return
 return plan(s,'Play',[[held,null],[next,pack]],()=>{
  const counts=s.transcriptions??={}
  counts[held.word]=(counts[held.word]??0)+1
  playRecord(s,[held.word,next])
  return {record:true}
 },result(next))
}
export function advanceRecord(s,dt,emit=()=>{}){
 const disc=s.record
 if(!disc)return
 disc.time+=dt
 if(!disc.side&&disc.time>=1.15){
  disc.side=1
  emit({type:'sound',effect:'honk'})
 }
 if(disc.time>=2.45)s.record=null
}
