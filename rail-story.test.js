import test from 'node:test'
import assert from 'node:assert/strict'
import {start} from './town-engine.js'
import {slot,square} from './town-world.js'
import {depart,junctionExchange,railwayGoal} from './rail-story.js'
import {TownSession} from './town-interactions.js'
import {checkpointRoute} from './town-checkpoints.js'
import {bindInventory,drive} from './tools/town-replay.js'
import {encodePassword,decodePassword} from './password.js'

function speak(s,id){
 const {lines,cursor}=junctionExchange(s,id)
 s.conversations[id]=cursor
 return lines.join(' ')
}

function align(s){
 s.bindings.get(square('freight',s.sites.freight.points)).engaged=true
 assert.ok(s.world.apply([['OIL',slot('freight',s.sites.freight.points,'service')]]))
}
function loadSlide(s,subject='lighthouse'){
 const addr=square('cinema',s.sites.cinema.projector)
 assert.ok(s.world.apply([[s.world.at(addr),addr,null,subject]]))
}
function ready(){
 const s=start()
 align(s)
 assert.ok(s.world.apply([['CLOCK SPRING',square('station',s.sites.station.regulator)]]))
 return s
}

test('the crew want to get home regardless of which witnesses they meet',()=>{
 const s=start()
 for(const id of ['tess','portrait','groom','mate','kit','nellPhoto','nedPhoto']){
  speak(s,id)
  assert.equal(railwayGoal(s),'Get out of this place, wherever it is. Get back to Pip.')
 }
})

test('the complete projection works before meeting any witness, including after leaving the preview',()=>{
 const s=ready(),session=new TownSession(s)
 loadSlide(s,'ship')
 assert.match(railwayGoal(s),/back to Pip/)
 assert.equal(depart(s).route,'ship')
 session.returnToPlatform()
 assert.match(railwayGoal(s),/back to Pip/)
})

test('trip reactions yield to earlier conversations, new testimony and the next ride',()=>{
 const s=ready()
 assert.equal(depart(s).route,'loop')
 assert.doesNotMatch(railwayGoal(s),/Silver Junction/)
 assert.match(speak(s,'kit'),/Mum/)
 speak(s,'portrait')
 assert.match(speak(s,'kit'),/still eight/)
 assert.doesNotMatch(speak(s,'kit'),/Mum’s station this time|still eight/)
 loadSlide(s)
 assert.equal(depart(s).route,'sea')
 assert.equal(depart(s).route,'home')
 assert.match(speak(s,'tess'),/bet my brother.*coast/)
 for(let i=0;i<3;i++)assert.doesNotMatch(speak(s,'tess'),/bet my brother|heard you come straight back/)
 assert.ok(s.world.apply([[s.world.at(square('cinema',s.sites.cinema.projector)),null]]))
 assert.equal(depart(s).route,'loop')
 assert.match(speak(s,'tess'),/heard you come straight back/)
})

test('the groom remembers the return trip after the projection changes',()=>{
 const s=ready()
 assert.equal(depart(s).route,'loop')
 loadSlide(s)
 assert.match(speak(s,'groom'),/back at the same station/)
 assert.match(speak(s,'porter'),/try again/)
 assert.match(speak(s,'porter'),/always comes back to Silver Junction/)
})

test('Tess only asks for oil while the pivot is rusty, including after a return trip',()=>{
 const s=start()
 assert.match(speak(s,'tess'),/oil/i)
 align(s)
 const lever=s.bindings.get(square('freight',s.sites.freight.points))
 lever.engaged=false
 assert.doesNotMatch(speak(s,'tess'),/oil/i)
 lever.engaged=true
 s.trips=1
 s.lastRide='loop'
 for(let i=0;i<3;i++)assert.doesNotMatch(speak(s,'tess'),/oil/i)
})

test('the crew still want to go home after returning from the coast',()=>{
 const s=ready()
 assert.match(speak(s,'portrait'),/Kit/)
 for(const destination of ['station','sea']){
  if(destination==='sea')loadSlide(s)
  depart(s)
  assert.match(railwayGoal(s),/Pip/)
  if(s.returnStop)depart(s)
  assert.match(railwayGoal(s),/Pip/)
  assert.doesNotMatch(speak(s,'groom'),/negatives|wedding pictures/)
 }
})

test('the reason for neglect is distinct from the current mechanical blockers',()=>{
 const s=start()
 assert.match(speak(s,'kit'),/203 years.*still eight/)
 assert.match(speak(s,'tess'),/back.*rust.*oil/)
 assert.match(speak(s,'tess'),/brother.*Kit.*signal post/)
 assert.match(speak(s,'porter'),/station clock.*switch/)
})

test('Kit reports observations without announcing the mystery or a green signal too early',()=>{
 const s=start()
 for(const id of ['kit','portrait','kit']){
  assert.doesNotMatch(speak(s,id),/trapped|inside the photograph|border of the photograph/i)
 }
 assert.ok(s.world.apply([['CLOCK SPRING',square('station',s.sites.station.regulator)]]))
 assert.doesNotMatch(speak(s,'kit'),/green/)
})

test('only the museum witness reacts to examining the portrait across town',()=>{
 const visited=start(),unvisited=start()
 speak(visited,'portrait')
 for(let i=0;i<3;i++)assert.equal(speak(visited,'kit'),speak(unvisited,'kit'))
 assert.match(speak(visited,'graves'),/frame/)
 assert.match(speak(unvisited,'graves'),/Undertaker/)
})

test('repairing the train preserves introductions and does not imply departure or boarding',()=>{
 const s=ready(),initial=start()
 for(const id of ['mike','kit','mate','groom','nell','ned']){
  assert.equal(speak(s,id),speak(initial,id))
  assert.doesNotMatch(speak(s,id),/whistle|getting on|that pear|that broom|who she married/i)
 }
 assert.equal(s.trips,undefined)
})

test('pre-wedding conversations do not count as introductions at a repaired Junction',()=>{
 const game=new TownSession(),s=game.state
 for(const step of checkpointRoute('loop')){
  if(step[1]==='porter')break
  if(s.room==='quay'&&step[1]==='E')assert.ok(drive(game,['tap','mate']))
  if(step[1]==='table')assert.ok(drive(game,['tap','groom']))
  assert.ok(drive(game,bindInventory(s,step)),step.join(' '))
 }
 assert.ok(drive(game,['go','W']))
 assert.equal(s.room,'station')
 for(const id of ['mate','groom'])assert.equal(s.conversations[id].topic,'idle')
 const resumed=decodePassword(encodePassword(s))
 for(const id of ['mate','groom']){
  assert.match(speak(resumed,id),/flash/)
  assert.equal(resumed.conversations[id].topic,'first')
  const again=decodePassword(encodePassword(resumed))
  speak(again,id)
  assert.equal(again.conversations[id].topic,'ready')
 }
})

test('the wedding party remember the flash, not the substitutions that followed it',()=>{
 const s=start()
 for(const id of ['mate','groom']){
  for(let i=0;i<2;i++)assert.doesNotMatch(speak(s,id),/pear|broom/i)
 }
})

test('Kit distinguishes the pier from the last stop and remembers the first trip',()=>{
 const s=ready()
 loadSlide(s)
 depart(s)
 depart(s)
 assert.match(speak(s,'kit'),/looking for Mum’s station.*Aunt Tess/)
 assert.equal(depart(s).family,false)
 depart(s)
 assert.match(speak(s,'kit'),/Aunt Tess/)
 const addr=square('cinema',s.sites.cinema.projector)
 assert.ok(s.world.apply([[s.world.at(addr),null]]))
 assert.equal(depart(s).route,'loop')
 assert.match(speak(s,'kit'),/Aunt Tess/)
})

test('Kit remembers the sitting without identifying the photographer',()=>{
 const s=start()
 const memory=speak(s,'kit')
 assert.match(memory,/dad’s the conductor.*our picture.*203 years.*Mum.*last station/)
 assert.doesNotMatch(memory,/the photographer|wedding/i)
 assert.match(speak(s,'portrait'),/conductor’s son Kit.*teacher painted/)
 assert.match(speak(s,'kit'),/nine.*two hundred and eleven/)
})

test('first encounters acknowledge the visitors without hiding the local story or repeating',()=>{
 for(const [id,remark,story] of [
  ['porter',/A passenger in colour/,/station clock.*switch/],
  ['kit',/born in colour/,/still eight/],
  ['nell',/in colour/,/honeymoon/],['ned',/In colour/,/Original Hotel Venice/],
  ['tess',/rub off/,/oil/],
  ['graves',/ears/,/Undertaker/],['projectionist',/all the way round/,/Lighthouse Pier/]
 ]){
  const s=start(),first=speak(s,id)
  assert.match(first,remark)
  assert.match(first,story)
  for(let i=0;i<4;i++)assert.doesNotMatch(speak(s,id),remark)
 }
})

test('the conductor gets one first look at the colour coast, even after a loop',()=>{
 for(const loop of [true,false]){
  const s=ready()
  if(loop)assert.equal(depart(s).firstLook,undefined)
  loadSlide(s)
  const arrival=depart(s)
  assert.equal(arrival.firstLook.id,'porter')
  assert.match(arrival.firstLook.line,/ALL in colour/)
  assert.equal(depart(s).route,'home')
  assert.equal(depart(s).firstLook,undefined)
 }
})

test('either hotel and either wedding photo make sense before meeting the other owner',()=>{
 const first=id=>speak(start(),id)
 assert.match(first('nell'),/Hotel Venice.*divorce.*name.*across the street/)
 assert.match(first('ned'),/Original Hotel Venice.*ex-wife Nell.*Hotel Venice/)
 assert.match(first('nellPhoto'),/Ned and me.*wedding/)
 assert.match(first('nedPhoto'),/Nell and I got married/)
})

test('repairing the switch first keeps the history without a stale request for oil',()=>{
 for(const engaged of [true,false]){
  const s=ready()
  s.bindings.get(square('freight',s.sites.freight.points)).engaged=engaged
  const lines=Array.from({length:4},()=>speak(s,'tess')).join(' ')
  assert.match(lines,/Six times.*straight back/)
  if(engaged)assert.match(lines,/brother’s the conductor.*Kit/)
  assert.doesNotMatch(lines,/needs a little oil/)
 }
})

test('crew remember a successful crossing even after returning to a grey projection',()=>{
 const s=ready()
 loadSlide(s)
 assert.match(speak(s,'projectionist'),/picture’s in colour/)
 assert.match(speak(s,'projectionist'),/tunnel.*daylight/i)
 assert.equal(depart(s).route,'sea')
 assert.equal(depart(s).route,'home')
 assert.ok(s.world.apply([[s.world.at(square('cinema',s.sites.cinema.projector)),null]]))
 assert.equal(depart(s).route,'loop')
 assert.match(speak(s,'porter'),/sea air/)
 assert.doesNotMatch(speak(s,'porter'),/still going in circles/)
 assert.equal(depart(s).route,'repeat')
})

test('the first lighthouse service takes the family even without a prior loop, later services do not',()=>{
 for(const loop of [true,false]){
  const s=ready()
  if(loop){
   assert.equal(depart(s).family,true)
   assert.equal(depart(s).family,true)
  }
  loadSlide(s)
  assert.equal(depart(s).family,true)
  assert.equal(depart(s).route,'home')
  assert.equal(depart(s).family,false)
  assert.equal(depart(s).route,'home')
  loadSlide(s,'ship')
  assert.equal(depart(s).family,false)
 }
})
