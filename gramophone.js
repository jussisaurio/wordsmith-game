import {pantsStyles} from './junction-pants.js'
import {pack} from './town-world.js'
import {plan,result} from './town-interaction-plans.js'

const platform=[['CLOCK','CLOAK'],['PLANTS','PANTS'],['DYE','EYE'],['WINE','SWINE'],['JUICE','GOOSE']]
export const stationWords=[...platform.flat(),'EGGPLANTS','EGG','OMELETTE','SPRING ONION','SPRING','ONION','CLOCK SPRING',
 'WINEGLASS','PLATE','GLASS PLATE','SLIDE','ROSE','ROSE WINE','ROSE OIL',
 'GLASS','PLATE GLASS','GLASS ONION','GLASS EGG','GLASS CLOCK','GLASS EYE','EYEGLASS',
 'EGG YOLK','YOLK','ONION JUICE','GOOSE EGG','JUICE GLASS','WINE NOTE','ONION WINE','OLIVE OMELETTE','OIL PRESS',...Object.keys(pantsStyles),
 'TROUSER PRESS','TROUSER','PRESS','OLIVE','OLIVE OIL','OIL','WINEPRESS','NOTE']
export const pairs=[['FLOWER','FLOUR'],['BUTTER','BATTER'],...platform,['EGGPLANTS','EGG PANTS']]
export const flipTime=.46,flightTime=.62,recordLength=flipTime+flightTime
const reverse=new Map(pairs.flatMap(([a,b])=>[[a,b],[b,a]]))
export const homophone=word=>reverse.get(word)
function playRecord(s,pair){
 s.record={pair,time:0,side:0}
}
export function transcribe({s,held}){
 if(!held)return plan(s,'Play',null,()=>{
  playRecord(s,[])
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
 if(!disc.side&&disc.time>=flipTime){
  disc.side=1
  emit({type:'sound',effect:'honk'})
 }
 if(disc.time>=recordLength)s.record=null
}
