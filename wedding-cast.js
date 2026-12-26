export const storyPhase=s=>s.room==='station'?'negative':s.ending?'reception':'preparation'
export const substituted=s=>storyPhase(s)==='reception'
import {slot} from './town-world.js'
export const gateOpen=s=>!!s.world.at(slot('station',s.sites.station?.exitGate,'lock'))
// Roles persist even when the people filling them change.
const changes={mate:{from:'BEAR',to:'PEAR'},groom:{from:'GROOM',to:'BROOM'}}
export const replacement=(role,after)=>after&&Object.hasOwn(changes,role)?changes[role].to:null

export const previewComplete=s=>s.room==='station'&&gateOpen(s)
export function storyGoal(s){
 if(previewComplete(s))return 'End of preview · Silver Junction'
 if(s.room==='station')return 'Get out of Silver Junction.'
 return 'Find the wedding photographer.'
}
