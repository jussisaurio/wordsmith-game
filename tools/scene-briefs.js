import {briefs} from '../venice-briefs.js'
import {pathToFileURL} from 'node:url'

function requireText(record,keys,label){
 for(const key of keys)if(!record?.[key]?.trim())throw Error(label+' needs '+key)
}

export function validateEncounters(scenes,plans=briefs){
 for(const [scene,lines] of Object.entries(scenes)){
  const plan=plans[scene]
  requireText(plan,['before','pressure','after'],scene)
  if(plan.beats?.length!==lines.length)throw Error(scene+' needs a beat for every turn')
  for(const [i,[speaker]] of lines.entries()){
   const beat=plan.beats[i],label=scene+' '+(i+1)
   requireText(beat,['speaker','knows','feels','wants'],label)
   if(beat.speaker!==speaker)throw Error(label+' expected '+beat.speaker+' but got '+speaker)
  }
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const name=process.argv[2],plan=briefs[name]
 if(!plan)throw Error('Choose an encounter from '+Object.keys(briefs).join(', '))
 console.log(plan.before,plan.pressure)
 console.table(plan.beats)
 console.log(plan.after)
}
