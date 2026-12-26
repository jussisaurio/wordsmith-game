export const storyPhase=s=>s.room==='station'?'negative':s.ending?'reception':'preparation'
export const substituted=s=>storyPhase(s)==='reception'
// Roles persist even when the people filling them change.
const changes={mate:{from:'BEAR',to:'PEAR'},groom:{from:'GROOM',to:'BROOM'}}
export const replacement=(role,after)=>after&&Object.hasOwn(changes,role)?changes[role].to:null

export const previewComplete=s=>s.room==='station'&&['groom','mate'].every(id=>s.conversations[id]?.topic==='negative')
export function storyGoal(s){
 if(previewComplete(s))return 'End of preview · Silver Junction'
 if(s.room==='station')return 'You’re inside the photograph. Find out what happened to the others.'
 return 'Find the wedding photographer.'
}
