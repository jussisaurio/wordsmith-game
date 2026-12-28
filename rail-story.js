import {book} from './dialogue.js'
import {fittings} from './junction-pants.js'
import {cameraState,projection,untintedViews} from './railway-photo.js'
import {railwaySources,at} from './town-map.js'
import {driveState} from './town-process.js'
import {square,slot} from './town-world.js'

export const inRailway=room=>Object.hasOwn(railwaySources,room)
export const visitor=id=>id==='groom'||id==='mate'||id==='hero'
export const silverRoom=room=>inRailway(room)&&!['coast','rocks'].includes(room)
export const inColour=(s,item)=>s.world.catalog.has(item.word,'pigmented')||!!item.subject&&!untintedViews[item.subject]
export const switched=s=>!!s.bindings.get(square('freight',s.sites.freight?.points))?.engaged
export const lubricated=s=>!!s.world.at(slot('freight',s.sites.freight?.points,'service'))
const departureChecks=[
 {met:clockRunning,state:s=>clockState(s),lines:{
  empty:book.junction.conductor.empty,
  stalled:book.junction.conductor.stalled
 }},
 {met:switched,lines:{
  blocked:book.junction.conductor.blocked
 }}
]
export function departureReminders(s){
 const {porter,tess}=s.conversations
 const notes=[]
 if(porter&&!clockRunning(s))notes.push(clockState(s)==='stalled'
  ?'The spring in the station clock won’t turn the gears.'
  :'The station clock is broken. It controls the signal.')
 if(!switched(s)){
  if(tess?.topic)notes.push(lubricated(s)?'The switch in the freight yard still needs turning.':'The switch in the freight yard needs oil.')
  else if(porter)notes.push('The switch in the freight yard points to a dead end.')
 }
 return notes
}
const departureBlocks=(s,checks)=>checks.filter(check=>!check.met(s)).map(check=>check.lines[check.state?.(s)??'blocked'])
export const running=s=>departureChecks.every(check=>check.met(s))
export const clockState=s=>driveState(s,square('station',s.sites.station?.regulator))
export function clockRunning(s){
 return clockState(s)==='running'
}

export function departureOffer(s,n){
 if(s.departed||(!s.returnStop&&!running(s)))return
 return {label:s.returnStop?'Silver Junction':'Depart',decline:'Stay',verb:'depart',n}
}
const stops={
 sea:{room:'coast',arrival:cameraState,firstLook:{id:'porter',line:book.junction.conductor.line,duration:4}},
 rocks:{room:'rocks'}
}
export function depart(s){
 if(!departureOffer(s))return false
 if(s.returnStop){
  const {room,pos}=s.returnStop
  delete s.returnStop
  s.room=room
  s.pos=pos
  return {sequence:'departure',route:'home',screen:projection(s)}
 }
 const screen=projection(s),{reel}=screen
 const route=reel==='station'?(s.lastRide==='station'?'repeat':'loop'):reel
 const stop=stops[route]
 const firstLook=!s.visitedStops?.has(route)?stop?.firstLook:undefined
 // They try the Express until they see where the lighthouse service ends.
 const family=!s.visitedStops?.has('sea')&&(reel==='station'||reel==='sea')
 s.departed=route==='ship'
 if(!s.departed){
  s.trips=(s.trips??0)+1
  s.lastRide=reel
  if(stop){
   s.visitedStops??=new Set()
   s.visitedStops.add(route)
   s.returnStop={room:s.room,pos:s.pos}
   s.room=stop.room
   s.pos=at(3,5)
  }
 }
 return {sequence:'departure',route,screen,firstLook,family,pier:stop?.arrival?.(s)}
}

export function railwayGoal(s){
 if(s.departed)return 'End of preview'
 if(s.returnStop)return 'Find a way back home to Pip.'
 if(s.trips)return 'Find a way out of here and back home to Pip.'
 return 'Get out of this place, wherever it is. Get back to Pip.'
}

// Each visit plays one short exchange. Topics change with physical events
// or testimony, even if a player met the witnesses in a different order.
const text=book.junction.passengers
export const passengers={
 ...text,
 pumpkin:{...text.pumpkin,voice:'grower'},
 tomato:{...text.tomato,voice:'grower'},
 chef:{...text.chef,shown:{...text.chef.shown,'OLIVE OIL':text.chef.shown.OIL,WINEPRESS:text.chef.shown.PRESS}},
 gull:{...text.gull,voice:'groom'},
 porter:{...text.porter,blockers:departureChecks},
 projectionist:{...text.projectionist,interjectWhen:s=>projection(s).blank},
 kit:{...text.kit,settledWhen:s=>s.visitedStops?.has('sea')},
 nellPhoto:{...text.nellPhoto,voice:'nell'},
 nedPhoto:{...text.nedPhoto,voice:'ned'},
 nell:{...text.nell,stock:{room:'venice',site:'valet',word:'TROUSER PRESS',...text.nell.stock}},
 ned:{...text.ned,shown:fittings,wearing:{room:'veniceEast',word:'CLOAK',...text.ned.wearing}},
 cutaway:{...text.cutaway,voice:'graves'},
 graves:{...text.graves,evidenceWhen:(s,voice)=>s.conversations.portrait?.voice===voice},
 portrait:{...text.portrait,voice:'graves'}
}
// Trip reactions play once per ride. A new ride replaces any unheard
// reaction, so a sailor never recounts two incompatible journeys.
function nextTopic(s,script,last,voice){
 if(script.settledWhen?.(s))return 'settled'
 if(script.away&&s.returnStop)return 'away'
 if(script.screening){
  const view=projection(s)
  if(!view.subject)return 'empty'
  if(view.reel!=='station')return last.topic==='screening'?'again':'screening'
 }
 if(script.blockers){
  if(!s.trips)return 'ready'
  if(s.lastRide!=='station')return 'sea'
  if(s.visitedStops?.size)return last.trip!==s.trips?'setback':'sea'
  return last.trip!==s.trips?'repeat':'retry'
 }
 if(s.trips&&last.trip!==s.trips){
  if(script[s.lastRide])return s.lastRide
  if(script.loop&&s.lastRide==='station')return 'loop'
 }
 if(!last.evidence&&script.evidenceWhen?.(s,voice))return 'evidence'
 if(script.freed&&lubricated(s)&&!switched(s)&&last.topic!=='freed')return 'freed'
 if(!s.trips){
  if(script.ready&&last.topic&&running(s)&&!last.ready)return 'ready'
 }
 if(script.aligned&&switched(s)&&last.topic!=='aligned')return 'aligned'
 return script.again&&last.topic==='first'?'again':'first'
}
export const interjects=(s,id)=>passengers[id]?.interjectWhen?.(s)
export const shownReaction=(id,word)=>passengers[id]?.shown?.[word]
export function tradeState(s,id){
 const {stock,wearing}=passengers[id]
 const offer=stock??wearing
 if(!offer)return {}
 const addr=square(offer.room,s.sites[offer.room]?.[offer.site??id])
 return {changed:s.world.at(addr)?.word!==offer.word,supplied:!!s.bindings.get(addr)?.drawn}
}
export function junctionExchange(s,id,word){
 const script=passengers[id]
 if(!script)return
 const reaction=shownReaction(id,word)
 const voice=script.voice??id
 // Village cursors share the actor ID but have no Junction voice.
 const prior=s.conversations[id]
 const last=prior?.voice===voice?prior:{}
 // Seeing the player and having explained a topic are separate facts.
 if(reaction)return {lines:reaction,cursor:script.greeting?{...last,voice}:undefined}
 const blocked=script.blockers&&departureBlocks(s,script.blockers)
 const topic=interjects(s,id)?'interjection':blocked?.length?'blocked':nextTopic(s,script,last,voice)
 const met=Object.values(s.conversations).some(scene=>scene.voice===voice)
 const lines=passengerLines(script,topic,{met,...tradeState(s,id),blocked,
  visited:!!s.visitedStops?.size,rusty:!!script.rusty&&!lubricated(s)})
 const cursor={...last,topic,voice,trip:s.trips}
 if(topic==='evidence'||topic==='ready')cursor[topic]=true
 return {lines,cursor,voice:script.voice}
}

// Also used by the editor with references to draft lines instead of strings.
export function passengerLines(script,topic,{met,changed,supplied,blocked,visited,rusty}){
 const entry=topic==='blocked'?[...(visited?[]:script.blocked),...blocked]:[...script[topic]]
 if(topic==='first'&&rusty)entry.push(script.rusty)
 if(script.stock&&['first','again'].includes(topic)&&!changed)entry.push(script.stock.line)
 const outfit=script.wearing
 if(topic==='first'&&outfit)entry.push(...(changed?[outfit.exchanged]:supplied?[outfit.supplied]:outfit.request))
 if(topic==='again'&&outfit&&!changed)entry.splice(0,entry.length,supplied?outfit.supplied:outfit.repeat)
 return topic!=='interjection'&&script.greeting&&!met&&!changed&&!supplied?[script.greeting,...entry]:entry
}
