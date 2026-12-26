import {pack,square} from './town-world.js'
import {plan,result} from './town-interaction-plans.js'

// Each record can play in either direction. Only props on the platform are
// owned words. The three illustrations on the demonstration disc are not.
export const demonstration=[['HARE','HAIR'],['LEEK','LEAK'],['KNIGHT','NIGHT']]
export const stationWords=['QUAY','KEY']
const pairs=[...demonstration,stationWords,['FLOWER','FLOUR']]
const reverse=new Map(pairs.flatMap(([a,b])=>[[a,b],[b,a]]))
export const homophone=word=>reverse.get(word)
export function playRecord(s,tracks){
 s.record={tracks,index:0,time:0,side:0}
}
export function transcribe({s,held}){
 if(!held)return plan(s,'Play',null,()=>{
  playRecord(s,demonstration)
  return {record:true}
 })
 const next=homophone(held.word)
 if(!next||s.world.child(held))return
 return plan(s,'Play',[[held,null],[next,pack]],()=>{
  const counts=s.transcriptions??={}
  counts[held.word]=(counts[held.word]??0)+1
  playRecord(s,[[held.word,next]])
  return {record:true}
 },result(next))
}
export function advanceRecord(s,dt,emit=()=>{}){
 if(s.record===undefined&&s.checkedRecordRoom!==s.room){
  s.checkedRecordRoom=s.room
  const hasPlayer=Object.values(s.sites[s.room]).some(n=>s.bindings.get(square(s.room,n))?.f.phonograph)
  if(!hasPlayer)return
  playRecord(s,demonstration)
  emit({type:'sound',effect:'needle'})
 }
 const disc=s.record
 if(!disc)return
 disc.time+=dt
 if(!disc.side&&disc.time>=1.15){
  disc.side=1
  emit({type:'sound',effect:'honk'})
 }
 if(disc.time>=2.8){
  disc.time=0;disc.side=0
  if(++disc.index===disc.tracks.length)s.record=null
  else emit({type:'sound',effect:'needle'})
 }
}
