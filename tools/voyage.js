import {visits,parcel} from './venice-visits.js'
import {replyGroups} from './venice-dialogue.js'
import {Venice} from '../venice-engine.js'
import {scenes} from '../venice-lines.js'
import {rooms,edges,hitPort} from '../venice-map.js'
import {center} from '../town-geometry.js'
import {crossings,crossing,replay} from './venice-play.js'

// Replay the same route twice. This pass supplies the intended targets and
// authored scene identities. The actual evidence must come from the UI.
function point(s,site){
 const n=rooms[s.room].sites[site]
 const [cx,cy]=center(n),v=s.v
 // The berth, steamer and some items overhang their map squares.
 const hits=(x,y)=>hitPort(s.room,x,y,i=>s.tile(i),v)===n
 if(hits(cx,cy))return [cx,cy]
 let best=Infinity,point
 for(let y=8;y<320;y+=16)for(let x=8;x<480;x+=16){
  const distance=(x-cx)**2+(y-cy)**2
  if(distance<best&&hits(x,y)&&hits(x-5,y-5)&&hits(x+5,y+5)){
   best=distance;point=[x,y]
  }
 }
 if(!point)throw Error('No click target for '+s.room+' '+site)
 return point
}
function commands(s,[verb,a,b]){
 if(verb==='join')return [a,b]
 if(verb==='split')return ['right '+a]
 if(verb==='tap'&&Object.hasOwn(edges,a))return [a]
 const [x,y]=point(s,b??a)
 return [...verb==='use'?[a]:[],[verb==='hold'?'right':'click',x*2,y*2].join(' ')]
}
export const sailingRoutes=[...crossings()].map((_,i)=>i?'voyage'+(i+1):'voyage')
const tours={visits,hand:()=>parcel('hand'),post:()=>parcel('post'),share:()=>parcel('share')}
export const capturedRoutes=['ship','voyage',...Object.keys(tours)]
export const checkpointFor=route=>Object.hasOwn(tours,route)||sailingRoutes.includes(route)?'ship':route
export function voyage(route='voyage'){
 const variant=[...crossings()][sailingRoutes.indexOf(route)]
 if(!variant&&!Object.hasOwn(tours,route))throw Error('Unknown voyage '+route)
 const scripts=new Map(),pages=[],moves=[]
 for(const [name,lines] of Object.entries(scenes))
  for(const [i,page] of lines.entries())scripts.set(page,name+'.'+(i+1))
 const replies=[...replyGroups()]
 const s=new Venice()
 function describe(events){
  const expected=[]
  for(const event of events){
   if(event.film||event.scene)expected.push({kind:'film',scene:event.film??event.scene})
   const dialogue=event.dialogue??[]
   const reply=dialogue.filter(row=>!scripts.has(row))
   const role=id=>id==='king'?'mate':id
   const matches=replies.filter(group=>group.rows.length===reply.length&&
    reply.every(([id,text],i)=>role(id)===group.rows[i][0]&&text===group.rows[i][1]))
   for(const row of dialogue){
    const [speakerId,line]=row
    const script=scripts.get(row)??(matches.length===1?matches[0].scripts[reply.indexOf(row)]:undefined)
    const actor=scripts.has(row)?speakerId:role(speakerId)
    const page={kind:'dialogue',actor,script,speaker:s.speaker(speakerId).speaker,line,scene:rooms[s.room].name}
    expected.push(page)
    if(page.script)pages.push(page)
   }
   if(event.end)expected.push({kind:'film',scene:'End of this playtest'})
  }
  return expected
 }
 s.intro()
 const opening=describe([s.nextScene()])
 const actions=variant?crossing(variant).actions:tours[route]()
 replay(actions,({action,before,events})=>{
  moves.push({action:action.join(' '),commands:commands(new Venice(before),action),
   scene:rooms[before.room].name,expected:describe(events),destination:rooms[s.room].name,
   pack:s.hand.map(i=>i.word).sort()})
 },s)
 return {route,state:'ship',match:matchVoyage,leadIn:['Train journey','wreck'],opening,pages,moves}
}

// An identical sentence elsewhere cannot stand in for its actual occurrence.
// Require all intervening player actions, even the ones with no dialogue.
export function matchVoyage(frames,plan){
 let cursor=0
 const observed=new Map()
 function motion(){
  while(frames[cursor]?.kind==='motion')cursor++
 }
 function check(entry){
  motion()
  const frame=frames[cursor]
  if(frame?.kind!==entry.kind||frame.scene!==entry.scene)
   throw Error('Expected '+entry.kind+' at '+entry.scene+' in frame '+(cursor+1))
  if(entry.kind==='film'){
   const start=cursor
   while(frames[cursor]?.kind==='film'&&frames[cursor].scene===entry.scene)cursor++
   if(entry.scene!=='End of this playtest'&&cursor-start<2)
    throw Error('Incomplete film '+entry.scene)
   return
  }
  if(frame.line!==entry.line||frame.speaker!==entry.speaker)
   throw Error('Wrong page or speaker at frame '+(cursor+1))
  if(entry.script){
   const rows=observed.get(entry.script)??[]
   rows.push({index:cursor,actor:entry.actor})
   observed.set(entry.script,rows)
  }
  cursor++
 }
 for(const scene of plan.leadIn)check({kind:'film',scene})
 for(const page of plan.opening)check(page)
 for(const move of plan.moves){
  motion()
  const frame=frames[cursor++]
  if(frame?.kind!=='room'||frame.scene!==move.scene||frame.action!==move.action||
    JSON.stringify(frame.commands)!==JSON.stringify(move.commands))
   throw Error('Missing approach to '+move.action+' in '+move.scene)
  for(const entry of move.expected)check(entry)
 }
 if(cursor!==frames.length)throw Error('Unregistered frames after ending')
 return card=>{
  const rows=observed.get(card.script)?.slice(0,card.lines.length)
  if(rows?.length!==card.lines.length||rows.some(({actor,index},i)=>
   actor!==card.id||frames[index].line!==card.lines[i]))return
  const indices=rows.map(row=>row.index)
  return {indices,timeline:frames.slice(0,indices.at(-1)+1)}
 }
}
