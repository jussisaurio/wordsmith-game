import {square} from './town-world.js'
import {plan} from './town-interaction-plans.js'

const itemAt=(s,room,id)=>s.world.at(square(room,s.sites[room]?.[id]))
// The screen and the train share the exact same reel, even on a first visit.
export const untintedViews=Object.freeze({monochrome:'lighthouse'})
export function projection(s){
 const slide=itemAt(s,'cinema','projector')
 if(untintedViews[slide?.subject])return {reel:'station',subject:untintedViews[slide.subject]}
 if(slide?.subject)return {reel:slide.subject==='lighthouse'?'sea':slide.subject,subject:slide.subject}
 return slide?{reel:'station',blank:true}:{reel:'station'}
}
const beamIndex=s=>s.beam??0
export function rotateBeacon({s,f}){
 return plan(s,'Crank',null,()=>{
  s.beam=(beamIndex(s)+1)%f.beacon.length
  return {motion:'crank'}
 })
}
export function cameraState(s,room=s.room){
 const plate=itemAt(s,room,'back')
 const {crank}=s.sites[room]
 const beam=s.bindings.get(square(room,crank)).f.beacon[beamIndex(s)]
 return {beam,plate:!!plate,subject:plate?.subject}
}
export function photograph({s}){
 const {beam,plate}=cameraState(s)
 if(!plate)return plan(s,'Press',null,()=>({motion:'latch'}))
 const back=itemAt(s,s.room,'back')
 const edits=[[back,null],['SLIDE',back.at,null,beam]]
 return plan(s,'Shoot',edits,()=>({motion:'shutter'}))
}
