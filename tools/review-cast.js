import {readFileSync} from 'node:fs'
import {passengers,inRailway} from '../rail-story.js'
import {titles} from '../town-lines.js'
import {replacement} from '../wedding-cast.js'

import {parseCast} from '../cast-notes.js'
const cast=file=>parseCast(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file)
const village=cast('VILLAGE_CAST.md'),junction=cast('JUNCTION_CAST.md'),venice=cast('VENICE_CAST.md')
export function profileFor({id,room='',source='',speaker:label}){
 if(room==='venice-chapter'){
  if(id==='king')id='mate'
  if(!venice.has(id))throw Error('Missing Venice brief for '+id)
  return venice.get(id)
 }
 if(id==='hero')id='player'
 // A static gap can be keyed by the inspected object rather than its commentator.
 const speaker=label&&label===replacement(id,true)?label:passengers[id]?.voice??id
 const away=inRailway(room)||room==='exposure'||room.startsWith('departure-')||source.startsWith('passengers.')
 const profile=(away?junction:village).get(speaker)??(away?village:junction).get(speaker)
 if(!profile)throw Error('Missing character brief for '+id)
 return profile
}
for(const id of [...Object.keys(titles),...Object.keys(passengers),'player'])profileFor({id})

export function reviewStatus(card,result,baseline){
 if(!result)return 'pending'
 if(result.revision!==card.revision||JSON.stringify(result.profile??baseline)!==JSON.stringify(card.profile))return 'stale'
 return result.verdict
}
