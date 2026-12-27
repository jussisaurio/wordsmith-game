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
 {met:clockRunning,line:'The station clock’s broken. It controls the signal, so we can’t leave.'},
 {met:switched,line:'The switch in the freight yard points to a dead end.'}
]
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
 sea:{room:'coast',arrival:cameraState,firstLook:{id:'porter',line:'BLOODY HELL! It’s ALL in colour!',duration:4}},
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
 const route=reel==='station'?(s.trips?'repeat':'loop'):reel
 const stop=stops[route]
 const firstLook=!s.visitedStops?.has(route)?stop?.firstLook:undefined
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
 return {sequence:'departure',route,screen,firstLook,pier:stop?.arrival?.(s)}
}

export function railwayGoal(s){
 if(s.departed)return 'End of preview'
 if(s.returnStop)return 'Find a way back home to Pip.'
 if(s.trips)return 'Find a way out of here and back home to Pip.'
 return 'Get out of this place, wherever it is. Get back to Pip.'
}

// Each visit plays one short exchange. Topics change with physical events
// or testimony, even if a player met the witnesses in a different order.
const declineOil=['Keep it. That oil’s far too good for two-hundred-year-old bread.']
const admirePress=['Now that’s a lovely press. Mine used to put more oil on the ceiling than in the bottle.']
const passengers={
 chef:{
  shown:{
   OIL:declineOil,'OLIVE OIL':declineOil,PRESS:admirePress,WINEPRESS:admirePress,
   'TROUSER PRESS':['I press olives. The hotel does my trousers.']
  },
  first:['We serve our bread with freshly pressed olive oil.','The bread’s a little less fresh, since it’s been here for two centuries.'],
 },
 gull:{
  voice:'groom',
  first:['That’s the gull I practised my vows on.'],
 },
 mike:{
  first:[
   'Evening. You’re just in thyme for the show.',
   'If you know the words, sing a lung.',
   'I play all the old familiar toons on my Fauxnograph.'
  ],
  again:[
   'Nell hired me to play for one knight.',
   'That was two hundred and three years ago.',
   'I’ve been playing requests ever since.'
  ],
 },
 groom:{
  away:['I practised my wedding vows on that gull. I think it remembers.'],
  loop:['We’re back at the same station. I didn’t even get out of my seat.'],
  first:['Pip said “I do.” I remember that much.','Then the flash went off. Where’s Pip?'],
  again:['The photographer said to hold still for a second. How long have I been gone?'],
  sea:['That was our lighthouse. I could see it from the wedding.'],
  rocks:['I practised my wedding vows on a gull. Just saw it again on the rocks.'],
  ready:['Do you suppose Pip’s looking for me too?']
 },
 mate:{
  loop:['We’re back already? I haven’t even sat down yet.'],
  rocks:['Those rocks look a lot smaller from a boat.'],
  sea:['All that time at sea and I’ve never seen a train tie up at a pier.'],
  first:['Did the skipper get everyone home?','Last thing I remember, I was standing next to the groom.'],
  ready:['Do they let you put your head out of the window on a train?']
 },
 master:{
  greeting:'Good God. Take off your cap a moment. Is your HAIR in colour too?',
  loop:['You’re back. I used to give refunds when that happened.'],
  sea:['The coast! I can smell the salt on your coat.'],
  diverted:['I can hear the clock ticking from here.','We gave up running trains years before the clock broke.'],
  first:['Someone took our picture on this platform just before noon.','That was 203 years ago. My son Kit was eight.','He’s still eight.'],
  again:['Every train we sent out came right back to this platform.','By the time the clock broke, we’d stopped selling tickets.'],
  ready:['Two tickets on the noon train. One adult, one child.','I’ve kept them in this pocket for 203 years.']
 },
 tess:{
  shown:{
   'OLIVE OIL':['Hey! That’s salad dressing. I’m running a railway.'],
   'ROSE OIL':['I’m not putting perfume on my switch.']
  },
  greeting:'Hands off the tools. I don’t want any of that colour coming off on them.',
  loop:['I watched you leave. Then you rolled in from the other end of the platform.'],
  first:['Six times we sent that train out. Six times it came straight back to this station.','So I let the switch rust. It needs a little oil, I guess. But what’s the point?'],
  again:['My brother’s the stationmaster. He used to come down here to measure Kit against the signal post. Same mark every year.'],
  freed:['That’s the first time I’ve seen the brass under all that rust.'],
  sea:['I bet the conductor a drink the train would never reach the coast. I lost.'],
  aligned:['You’re on the main line now. Good luck.'],
  ready:['My brother’s the stationmaster. He’s been packed for 203 years.']
 },
 porter:{
  greeting:'Is that RED? I’ve spent 203 years telling my signal flags apart by the holes!',
  repeat:['Same platform. Same lamp. I was hoping it’d be different with you aboard.','Shall we try again?'],
  retry:['We’re still going in circles. Want to try again?'],
  away:['End of the line. Back to Silver Junction?'],
  sea:['Shall we take another trip?'],
  blockers:departureChecks,
  ready:['The signal’s clear. First time in 203 years we’ve had new passengers. Shall we go?']
 },
 projectionist:{
  greeting:'Good heavens! You’re in colour all the way round!',
  screening:['For 203 years that sea’s been grey.','Is that what blue looks like?'],
  first:[
   'For 203 years I’ve shown passengers the view from Lighthouse Pier. We always come back to Silver Junction.',
   'Grandad painted every slide by hand. He’d paint the lighthouse stripes red. All I’ve ever seen is grey.'
  ],
  again:['I once showed the lighthouse upside down. Nobody said a word.']
 },
 kit:{
  greeting:'DAD! The people of colour are here! You said I made them up!',
  loop:['Dad was still waving goodbye when you came back.'],
  first:['Dad says I can cross the tracks on my own when I’m nine.','I’m two hundred and eleven.'],
  again:['Mum said she’d be waiting at the other end. That was 203 years ago.','I hope she brought a book.'],
  ready:['Mum hasn’t seen me in 203 years. Do you think she’ll recognise me?'],
  shown:{
   ROSE:['Can I see the other side?','Oh! It’s red on the back too!'],
  }
 },
 vera:{
  greeting:'Stay back! You’re in colour. How do I know it won’t spread?',
  loop:['I waved as you left.','I hadn’t even put my hand down when you came past again.'],
  first:['I tried walking out of town along the tracks.','There’s a strip of white across the tracks. It goes on for miles in both directions.'],
  again:['I stepped over that white line east of town. Came out by the west tunnel.']
 },
 nellPhoto:{
  voice:'nell',
  first:['That’s us outside the town hall.','Ned made me climb all those steps in heels.']
 },
 nedPhoto:{
  voice:'ned',
  first:['That’s the town hall behind us.','Nell and I got married there.']
 },
 nell:{
  greeting:'NED! Get to your window! I’ve got a guest in colour!',
  loop:['My ex-husband waved at me when the train came back. First time in years.'],
  first:['We were going to Venice on honeymoon. Then we got stuck here.','I opened the hotel. Ned got the name in the divorce. I kept using it.'],
  again:['The hotel opposite hired a man to stand in the window and look like a happy guest.'],
  ready:['We never made it to Venice. I use our honeymoon tickets as bookmarks.'],
  shown:{ONION:['I was chopping onions when my husband asked for a divorce. He thought I was heartbroken.']}
 },
 ned:{
  greeting:'In colour, are we? Wait till the hotel across the street sees you!',
  loop:['My ex-wife waved at me when the train came back. I nearly fell out of the window.'],
  first:['Welcome to the original Hotel Venice.','The Hotel Venice across the street opened first. Mine was the first one called the Original.'],
  again:['My ex-wife runs the hotel opposite. We recommend each other to difficult guests.'],
  ready:['We got stuck here on our honeymoon. I wonder if Nell kept the tickets.']
 },
 cutaway:{
  voice:'graves',
  first:[
   'Oh, you’ve found my favourite! I made the bellows myself. Seventeen folds.',
   'Under the black cloth I can see the whole room on the focusing screen. Upside down, of course.',
   'I made a little brass gear to move the lens. One turn and I can count the hairs on a fly.',
   'Once it’s in focus, I swap the screen for a holder with a glass plate coated in silver salts.',
   'Then I open the shutter. For a portrait, I count to three.',
   'I’ve yet to get a fly to sit that long.'
  ]
 },
 graves:{
  greeting:'Oh, magnificent! Even the insides of your ears are in colour!',
  first:['Undertaker by trade. Nobody ages here. Nobody dies.','So I took the lids off the coffins and made all these lovely display cases.'],
  again:['I built the camera over there from the original plans. Even the screws are the right size.'],
  evidence:['I’ve replaced the frame on Kit’s school portrait four times in 203 years.','Kit still fits into that school coat.'],
  ready:['I was an undertaker before we got stuck here. I’m in no hurry to get back to work.']
 },
 portrait:{
  voice:'graves',
  first:['Kit’s in the front row, on the right. His teacher painted the whole class.','She gave it to him the day before he was supposed to leave.']
 }
}
// Trip reactions play once per ride. A new ride replaces any unheard
// reaction, so a sailor never recounts two incompatible journeys.
function nextTopic(s,script,last,voice){
 if(script.away&&s.returnStop)return 'away'
 if(script.screening&&projection(s).reel!=='station')return last.topic==='screening'?'again':'screening'
 if(script.blockers){
  if(!s.trips)return 'ready'
  if(s.lastRide!=='station')return 'sea'
  return last.trip!==s.trips?'repeat':'retry'
 }
 if(s.trips&&last.trip!==s.trips){
  if(script[s.lastRide])return s.lastRide
  if(script.loop&&s.lastRide==='station')return 'loop'
 }
 if(script.evidence&&s.conversations.portrait?.voice===voice&&!last.evidence)return 'evidence'
 if(script.freed&&lubricated(s)&&!switched(s))return 'freed'
 if(!s.trips){
  if(script.ready&&last.topic&&running(s)&&!last.ready)return 'ready'
  if(script.diverted&&last.topic&&clockRunning(s)&&!switched(s))return 'diverted'
 }
 if(script.aligned&&switched(s))return 'aligned'
 return script.again&&last.topic==='first'?'again':'first'
}
export const shownReaction=(id,word)=>passengers[id]?.shown?.[word]
export function junctionExchange(s,id,word){
 const script=passengers[id]
 if(!script)return
 const reaction=shownReaction(id,word)
 if(reaction)return {lines:reaction}
 const last=s.conversations[id]??{}
 const blocked=script.blockers?.filter(check=>!check.met(s))
 const voice=script.voice??id
 const topic=blocked?.length?'blocked':nextTopic(s,script,last,voice)
 const entry=topic==='blocked'?['Noon train.',...blocked.map(check=>check.line)]:script[topic]
 const lines=script.greeting&&!last.topic?[script.greeting,...entry]:entry
 const cursor={...last,topic,voice,trip:s.trips}
 if(topic==='evidence'||topic==='ready')cursor[topic]=true
 return {lines,cursor,voice:script.voice}
}
