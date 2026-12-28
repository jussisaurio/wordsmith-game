import {book} from '../dialogue.js'
import {assembleScenes,lines,scenes,sourcePage} from '../venice-lines.js'
import {rooms} from '../venice-map.js'
import {Venice} from '../venice-engine.js'
import {allRoutes,routeActions,replay,player} from './venice-play.js'
import {replyGroups} from './venice-dialogue.js'

// These observations explain gaps. They never substitute for seeing a
// conversation in the game or count as approval of its writing.
function sceneNote(script,assembled){
 const [name,page]=script.split('.')
 const sequence=scenes[name]
 if(!sequence)return
 const row=assembled[name][sourcePage(sequence,Number(page)-1)]
 // Only link actual shared source rows. Identical prose can be unrelated.
 const other=Object.keys(assembled).filter(id=>id!==name&&assembled[id].includes(row))
 if(other.length)return 'This beat also appears in '+other.join(', ')+'. Seeing it there does not establish a separate scene here.'
}

export function gapNotes(scripts){
 const result=new Map(),wanted=new Set(scripts)
 if(!wanted.size)return result
 const assembled=assembleScenes(book.venice.scenes)
 for(const script of wanted){
  const note=sceneNote(script,assembled)
  if(note)result.set(script,note)
 }
 const replies=[...replyGroups()].filter(group=>group.scripts.some(key=>wanted.has(key)))
 if(!replies.length)return result
 const records=new Map(replies.map(group=>[group,{available:0,chosen:0,spoken:0}]))
 const seen=new Set()
 for(const route of allRoutes)replay(routeActions(route),({before,index})=>{
  const key=JSON.stringify(before)
  if(seen.has(key))return
  seen.add(key)
  const s=new Venice(before)
  const sites=Object.keys(rooms[s.room].sites)
  const role=id=>id==='king'?'mate':id
  for(const [group,record] of records){
   const {id,variant,rows}=group
   const response=lines(id,{...s.v,repeat:!!s.flags['talk-'+id]})
   if(response!==book.venice.replies[id][variant])continue
   record.chosen++
   const site=sites.find(site=>role(s.actor(site))===id)
   if(!site)continue
   record.available++
   const events=player(new Venice(before)).play(['tap',site])
   const action='Tapping '+site+' after step '+index+' of '+route
   const observed=events.flatMap(event=>event.dialogue??[])
   const film=events.find(event=>event.film)?.film
   record.attempt??=action+(film?' played the '+film+' film':observed.length?' gave another reply':' gave no reply')
   if(observed.length!==rows.length||!rows.every(([speaker,text],i)=>
     speaker===role(observed[i][0])&&text===observed[i][1]))continue
   record.spoken++
   record.example??=action
  }
 })
 for(const [group,{chosen,available,spoken,example,attempt}] of records){
  const note=spoken?example+' matched the lines in simulation. Check the actual screen.':
   available?'The reply selector matched '+available+' times with the speaker present. '+attempt+'.':
   chosen?'The reply selector matched '+chosen+' times, always without the speaker in the room.':
   'The reply selector never chose this variant in '+seen.size+' sampled positions.'
  for(const script of group.scripts)if(wanted.has(script))result.set(script,note)
 }
 return result
}
