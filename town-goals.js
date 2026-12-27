import {inRailway,tradeState,departureReminders} from './rail-story.js'
import {storyGoal} from './wedding-cast.js'
import {premise} from './town-lines.js'

// Rebuild the notebook from people encountered and physical progress.
// Never infer that a player knows the entire route from their current room.
function junction(s){
 const notes=[],seen=s.conversations
 if(s.departed)return notes
 const {changed:returned,supplied:signed}=tradeState(s,'ned')
 const {changed:released}=tradeState(s,'nell')
 if(signed&&!released)notes.push('Ned signed the note for Nell.')
 else if(released&&!returned)notes.push('Ned wants his wedding trousers back.')
 else if(!returned){
  if(seen.ned?.topic)notes.push('Ned wants a spare pair of pants before he signs.')
  if(seen.nell?.topic)notes.push('Nell wants Ned to admit in writing that her hotel opened first.')
 }
 notes.push(...departureReminders(s))
 return notes
}

export function goalReminder(s){
 if(inRailway(s.room))return {goal:storyGoal(s),notes:junction(s)}
 if(s.ending)return {goal:storyGoal(s),notes:[]}
 const notes=[]
 if(!s.milled&&!s.baked)notes.push('The miller still owes the baker flour.')
 if(!s.crewReady&&(s.conversations.skipper||s.conversations.keeper))
  notes.push('The ferry is waiting for its first mate.')
 return {goal:premise,notes}
}
