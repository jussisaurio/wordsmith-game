import {inRailway,railwayGoal} from './rail-story.js'
export const storyPhase=s=>inRailway(s.room)?'negative':s.ending?'reception':'preparation'
export const substituted=s=>storyPhase(s)==='reception'
export const canWordcraft=s=>!substituted(s)
// Roles persist even when the people filling them change.
const changes={hero:{from:'WORDSMITH',to:'SWORDSMITH'},mate:{from:'BEAR',to:'PEAR'},groom:{from:'GROOM',to:'BROOM'}}
export const replacement=(role,after)=>after&&Object.hasOwn(changes,role)?changes[role].to:null

export function playerIdentity(s){
 const name=replacement('hero',substituted(s))??changes.hero.from
 return {title:name[0]+name.slice(1).toLowerCase(),sprite:substituted(s)?'swordsmith':'hero'}
}

export const previewComplete=s=>!!s.departed
export function storyGoal(s){
 if(inRailway(s.room))return railwayGoal(s)
 return 'Collect the wedding pictures for Pip.'
}
