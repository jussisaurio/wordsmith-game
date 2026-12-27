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
 const route=reel==='station'?(s.lastRide==='station'?'repeat':'loop'):reel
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
export const passengers={
 chef:{
  shown:{
   OIL:declineOil,'OLIVE OIL':declineOil,PRESS:admirePress,WINEPRESS:admirePress,
   'TROUSER PRESS':['I press olives. The hotel does my trousers.']
  },
  first:['We serve our bread with freshly pressed olive oil.','The bread’s a little less fresh, since it’s been here for two centuries.'],
 },
 gull:{
  voice:'groom',
  first:['I practised my vows on a gull back home. It said yes.'],
 },
 mike:{
  first:[
   'Evening. You’re just in thyme for the show.',
   'If you know the words, sing a lung.',
   'I play all the old familiar toons on my Fauxnograph.'
  ],
  again:[
   'Nell, the owner here, hired me to play for one knight.',
   'That was two hundred years ago.',
   'I’ve been playing requests ever since.'
  ],
 },
 groom:{
  away:['That gull looks just like the one I practised my vows on.'],
  loop:['We’re back at the same station. I didn’t even get out of my seat.'],
  first:['Pip and I had just got married.','Then the flash went off. Where’s Pip?'],
  again:['The photographer said to hold still for a second. How long have I been gone?'],
  sea:['That lighthouse looked just like the one back home.'],
  rocks:['That gull on the rocks looked just like the one back home.'],
  ready:['Do you think Pip’s looking for me?']
 },
 mate:{
  loop:['We’re back already? I haven’t even sat down yet.'],
  rocks:['Those rocks look a lot smaller from a boat.'],
  sea:['All that time at sea and I’ve never seen a train tie up at a pier.'],
  first:['Did the skipper get everyone home?','I was standing next to the groom when the flash went off.'],
  ready:['Do they let you put your head out of the window on a train?']
 },
 master:{
  greeting:'Good God. Even the hair under your cap is in colour!',
  loop:['You’re back. I used to give refunds when that happened.'],
  sea:['The coast! I can smell the salt on your coat.'],
  diverted:['I can hear the clock ticking from here.','We gave up running trains years before the clock broke.'],
  first:['Someone took our picture on the station platform just before noon.','That was 203 years ago. My son Kit was eight.','He’s still eight.'],
  again:['Every train we sent out came right back to this platform.','By the time the clock broke, we’d stopped selling tickets.'],
  ready:['Two tickets on the noon train. One adult, one child.','I’ve kept them in this pocket for 203 years.']
 },
 tess:{
  shown:{
   OIL:['My dad used to come home smelling of that oil.'],
   'OLIVE OIL':['Hey! That’s salad dressing. I’m running a railway.'],
   'ROSE OIL':['I’m not putting perfume on my switch.']
  },
  greeting:'You’re in colour! Does it rub off? I’ve just cleaned my tools.',
  loop:['I heard you leave. Then I heard you come straight back.'],
  first:['Six times we sent that train out. Six times it came straight back to this station.','After that I let the switch rust.'],
  rusty:'It needs a little oil, I guess. But what’s the point?',
  again:['My brother used to measure his son Kit against the signal post. Same mark every year.'],
  freed:['That pivot hasn’t been this clean in years.'],
  sea:['I bet the conductor a drink the train would never reach the coast. I lost.'],
  aligned:['You’re on the main line now. Good luck.'],
  ready:['My brother’s the stationmaster. He’s been packed for 203 years.']
 },
 porter:{
  greeting:'Is that RED? I’ve spent 203 years telling my signal flags apart by the holes!',
  repeat:['Same platform. Same lamp. I was hoping it’d be different with you aboard.','Shall we try again?'],
  retry:['We’re still going in circles. Want to try again?'],
  setback:['Back at Silver Junction. I was getting used to the sea air.','Shall we try again?'],
  away:['End of the line. Back to Silver Junction?'],
  sea:['Shall we take another trip?'],
  blockers:departureChecks,
  ready:['The signal’s clear. First time in 203 years we’ve had new passengers. Shall we go?']
 },
 projectionist:{
  greeting:'Good heavens! You’re in colour all the way round!',
  screening:['For 203 years the sea on my screen was grey. Look at it now!'],
  first:[
   'Back when the train ran, I’d show the passengers a picture of Lighthouse Pier in the tunnel. We always came back to Silver Junction.',
   'Grandad painted every slide by hand. He swore the lighthouse stripes were red. For 203 years they looked grey to me.'
  ],
  again:['I once showed the lighthouse upside down. Nobody said a word.']
 },
 kit:{
  greeting:'Are there more people of colour where you live?',
  loop:['Dad says your train came back before he’d finished waving goodbye.'],
  first:['Dad says I can cross the tracks on my own when I’m nine.','I’m two hundred and eleven.'],
  again:['Mum said she’d meet my train at the other end. That was 203 years ago.','I hope she brought a book.'],
  ready:['Mum hasn’t seen me in 203 years. Do you think she’ll recognise me?'],
  shown:{
   ROSE:['Can I see the other side?','Oh! It’s red on the back too!'],
  }
 },
 vera:{
  greeting:'Stay back! You’re in colour. How do I know it won’t spread?',
  loop:['I heard the train leave.','Then I heard it pull straight back in.'],
  first:['I tried walking out of town along the tracks.','There’s a strip of white across the tracks. It goes on for miles in both directions.'],
  again:['I stepped over the white line across the tracks east of town. Came out by the west tunnel.']
 },
 nellPhoto:{
  voice:'nell',
  first:['That’s Ned and me outside the town hall on our wedding day. He made me climb all those steps in heels.']
 },
 nedPhoto:{
  voice:'ned',
  first:['Nell and I got married at that town hall. She wanted a church. I wanted somewhere with heating.']
 },
 nell:{
  greeting:'A guest in colour! And me with nothing but grey towels.',
  loop:['Ned runs the hotel opposite. He’s my ex-husband. He waved at me when your train came back. First time in years.'],
  first:[
   'Ned and I got stuck here on our honeymoon. We never made it to Venice.',
   'So I opened the Hotel Venice. In the divorce, I got the hotel and Ned got the name.',
   'He opened another Hotel Venice across the street. I kept my sign.',
   'He demanded I take down the name of the hotel. So I took down his trousers instead.',
   'They were on the washing line.'
  ],
  again:['My ex-husband Ned charged me rent for the name Hotel Venice. I charged him the same amount for storing his trousers.'],
  ready:['My ex-husband Ned and I never made it to Venice. I use our honeymoon tickets as bookmarks.'],
  shown:{ONION:['I was chopping onions when my husband asked for a divorce. He thought I was heartbroken.']}
 },
 ned:{
  greeting:'In colour! Now I’ve seen everything.',
  loop:['My ex-wife Nell waved from her hotel when the train came back. I nearly fell out of the window.'],
  first:[
   'Welcome to the Original Hotel Venice.',
   'My ex-wife Nell opened her Hotel Venice first. Mine was the first one called the Original.',
  ],
  wearing:{
   room:'veniceEast',word:'CLOAK',
   line:'Nell’s had my only pair of trousers for two hundred years. I’m tired of freezing my knees off. I’d give this cloak for a pair of trousers.',
   repeat:'I’ll trade you my cloak for a pair of trousers.',
   exchanged:'My ex-wife kept those trousers for two hundred years. Still a crease in them.'
  },
  again:['My ex-wife runs the hotel opposite. We recommend each other to difficult guests.'],
  ready:['My ex-wife and I got stuck here on our honeymoon. I wonder if she kept our tickets to Venice.']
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
  evidence:['I’ve replaced the frame on that school portrait four times in 203 years.','The stationmaster’s son Kit still fits into the coat he wore for it.'],
  ready:['I was an undertaker before we got stuck here. I’m in no hurry to get back to work.']
 },
 portrait:{
  voice:'graves',
  first:['The stationmaster’s son Kit is in the front row, on the right. His teacher painted the whole class.','She gave it to him the day before he was supposed to leave.']
 }
}
// Trip reactions play once per ride. A new ride replaces any unheard
// reaction, so a sailor never recounts two incompatible journeys.
function nextTopic(s,script,last,voice){
 if(script.away&&s.returnStop)return 'away'
 if(script.screening&&projection(s).reel!=='station'&&last.topic!=='screening')return 'screening'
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
 if(script.evidence&&s.conversations.portrait?.voice===voice&&!last.evidence)return 'evidence'
 if(script.freed&&lubricated(s)&&!switched(s)&&last.topic!=='freed')return 'freed'
 if(!s.trips){
  if(script.ready&&last.topic&&running(s)&&!last.ready)return 'ready'
  if(script.diverted&&last.topic&&clockRunning(s)&&!switched(s))return 'diverted'
 }
 if(script.aligned&&switched(s)&&last.topic!=='aligned')return 'aligned'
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
 const entry=topic==='blocked'?['Noon train.',...blocked.map(check=>check.line)]:[...script[topic]]
 if(topic==='first'&&script.rusty&&!lubricated(s))entry.push(script.rusty)
 const outfit=script.wearing
 const changed=outfit&&s.world.at(square(outfit.room,s.sites[outfit.room]?.[id]))?.word!==outfit.word
 if(topic==='first'&&outfit)entry.push(changed?outfit.exchanged:outfit.line)
 if(topic==='again'&&outfit&&!changed)entry.splice(0,entry.length,outfit.repeat)
 const lines=script.greeting&&!last.topic&&!changed?[script.greeting,...entry]:entry
 const cursor={...last,topic,voice,trip:s.trips}
 if(topic==='evidence'||topic==='ready')cursor[topic]=true
 return {lines,cursor,voice:script.voice}
}
