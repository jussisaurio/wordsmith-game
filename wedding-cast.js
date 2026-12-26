export const storyPhase=s=>s.room==='station'?'negative':s.ending?'reception':'preparation'
export const substituted=s=>storyPhase(s)==='reception'
import {unlocked} from './town-map.js'
export const gateOpen=s=>unlocked(s.world,'station',s.sites.station?.exitGate)
// Roles persist even when the people filling them change.
const changes={mate:{from:'BEAR',to:'PEAR'},groom:{from:'GROOM',to:'BROOM'}}
export const replacement=(role,after)=>after&&Object.hasOwn(changes,role)?changes[role].to:null

export const previewComplete=s=>s.room==='station'&&s.pos===s.sites.station.exitGate&&gateOpen(s)
export function storyGoal(s){
 if(previewComplete(s))return 'End of preview · Silver Junction'
 if(s.room==='station')return 'Get out of Silver Junction.'
 return 'Find the wedding photographer.'
}
