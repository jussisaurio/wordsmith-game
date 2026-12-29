import {validateScore} from '../score.js'

import {kitKeys} from '../kit.js'
export const keyName=(voice,midi)=>voice==='kit'?(kitKeys[midi]??'Tom '+pitchName(midi)):pitchName(midi)
export const pitchName=midi=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][midi%12]+(Math.floor(midi/12)-1)
export const stepsPerBar=score=>score.meter*score.division
export const stepsIn=score=>stepsPerBar(score)*score.bars

export function noteAt(notes,step){
 return notes.findIndex(([start,,length])=>step>=start&&step<start+length)
}

// One monophonic lane per track. Don't silently shorten adjacent notes.
export function changeNote(score,trackIndex,index,replacement){
 const notes=score.tracks[trackIndex].notes.slice()
 if(index>=0)notes.splice(index,1)
 if(replacement)notes.push(replacement)
 notes.sort((a,b)=>a[0]-b[0])
 const tracks=score.tracks.slice()
 tracks[trackIndex]={...tracks[trackIndex],notes}
 return validateScore({...score,tracks})
}

export function history(initial){
 let current=validateScore(initial)
 const past=[],future=[]
 return {
  get score(){return current},
  get canUndo(){return past.length>0},
  get canRedo(){return future.length>0},
  commit(next){
   validateScore(next)
   if(JSON.stringify(current)===JSON.stringify(next))return
   past.push(current)
   if(past.length>80)past.shift()
   current=next
   future.length=0
  },
  undo(){
   if(!past.length)return
   future.push(current)
   current=past.pop()
  },
  redo(){
   if(!future.length)return
   past.push(current)
   current=future.pop()
  }
 }
}
