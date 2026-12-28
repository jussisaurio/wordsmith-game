import data from './dialogue.json' with {type:'json'}
import {validateDialogue} from './dialogue-format.js'
import {turns} from './dialogue-turns.js'
export const book=validateDialogue(data)

// Keep the speaker and spoken line together when a timed scene uses a row.
export function speech([id,line]){
 return {id,line}
}

// Keep the authored timing and one-off events on the opening line. Replies
// hold that shot after its movement has finished, with their own reading time.
export function timedTurns(beat){
 if(!beat.line)return [beat]
 if(beat.line.omit){
  const {id,line,...silent}=beat
  return silent.cue||silent.stops||silent.revealIdentity?[silent]:[]
 }
 const {cue,stops,revealIdentity,...shot}=beat
 return turns(beat.id,beat.line).map(([id,line],index)=>index===0?
  {...beat,id,line}:
  {...shot,id,line,continuation:true,duration:Math.max(1.6,.6+line.length/15)})
}
