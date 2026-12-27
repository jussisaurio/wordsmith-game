import {readFileSync} from 'node:fs'
import {passengers,inRailway} from '../rail-story.js'
import {titles} from '../town-lines.js'
import {replacement} from '../wedding-cast.js'

function cast(file){
 const rows=new Map()
 for(const line of readFileSync(new URL('../'+file,import.meta.url),'utf8').split('\n')){
  if(!line.startsWith('|')||line.startsWith('| ID |')||line.startsWith('| ---'))continue
  const cells=line.slice(1,-1).split('|').map(s=>s.trim())
  const [id,character,background,wants,blindSpot,voice,beats]=cells
  if(!line.endsWith('|')||cells.length!==7||cells.some(s=>!s)||rows.has(id))
   throw Error('Invalid character brief in '+file+' for '+id)
  rows.set(id,{character,background,wants,blindSpot,voice,beats})
 }
 return rows
}
const village=cast('VILLAGE_CAST.md'),junction=cast('JUNCTION_CAST.md')
export function profileFor({id,room='',source='',speaker:label}){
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
