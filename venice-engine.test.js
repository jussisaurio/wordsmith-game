import test from 'node:test'
import assert from 'node:assert/strict'
import {encodeVenice,decodeVenice} from './venice-password.js'
import {Venice} from './venice-engine.js'
import {rooms,edges,hitPort} from './venice-map.js'
import {ChapterSession} from './chapter-session.js'
import {scenes} from './venice-lines.js'

function run(){
 const s=new Venice(),events=[]
 const session=new ChapterSession(s,event=>events.push(event))
 const held=w=>{const i=s.world.held(w);assert.ok(i,'Missing '+w+' in '+s.hand.map(i=>i.word));return i}
 function checkSave(){
  assert.deepEqual(decodeVenice(encodeVenice(s))?.save(),s.save())
 }
 function tap(site,word){
  const n=edges[site]??rooms[s.room].sites[site]
  assert.notEqual(n,undefined,site)
  const length=events.length
  session.target(n,'',word?held(word).id:null)
  session.tick(3)
  assert.ok(events.length>length,s.room+' unreachable '+site)
  const result=events.at(-1)
  assert.ok(result.ok,s.room+' '+site+' '+word+' '+result.text)
  for(let page;(page=s.nextScene());)events.push(page)
  checkSave()
  return result
 }
 function feed(word){
  tap('W');tap('N');tap('W')
  const result=tap('saurus',word)
  tap('E');tap('S');tap('E')
  return result
 }
 function split(w){
  session.separate(held(w).id)
  assert.ok(events.at(-1).ok,'Cannot split '+w)
  for(let page;(page=s.nextScene());)events.push(page)
  checkSave()
 }
 function join(a,b){
  session.combine(held(a).id,held(b).id)
  assert.ok(events.at(-1).ok,'Cannot join '+a+' and '+b)
  checkSave()
 }
 function winPrize(precombine=false,quick='QUICK'){
  if(precombine){
   join('SUPER',quick)
   tap('alba','SUPER '+quick)
  }else{
   tap('alba','QUICK')
   tap('alba','SUPER')
  }
  assert.equal(tap('flag').outcome,'sisters')
  split('GIANT PLASTIC TROPHY')
  held('PLASTIC TROPHY')
  held('GIANT')
 }
 function raceFromQuay(){
  tap('E');tap('S');tap('amalgam');split('MERCURY THERMOMETER')
  tap('N');tap('W');feed('MERCURY');split('QUICKSILVER');tap('steamer');tap('glue');split('SUPERGLUE');tap('S');tap('W')
  winPrize()
 }
 return {s,tap,feed,split,join,events,held,winPrize,raceFromQuay}
}

test('two clearances × two lifts × three dives × two palace visit patterns',()=>{
 let runs=0
 for(const roof of [true,false])for(const lift of ['pump','grow'])for(const access of ['bell','air','glass'])for(const direct of [true,false]){
  const {s,tap,feed,split,join,events,winPrize}=run()
  tap('S')
  if(direct){tap('gilder');tap('vera');assert.ok(s.v.crowned)}
  if(!roof){tap('heels');split('HIGH HEELS')}
  tap('E');tap('bottle');tap('amalgam');split('MERCURY THERMOMETER');tap('N');tap('W');feed('MERCURY');split('QUICKSILVER')
  const alt=direct&&roof&&access==='air'
  if(alt)feed('QUICK')
  tap('steamer');tap('glue');split('SUPERGLUE')
  if(access==='air'){tap('horn');split('AIR HORN')}
  tap('S');tap('W')
  winPrize(direct,alt?'FAST':'QUICK')
  if(access==='bell'||lift==='pump'){tap('board');tap('E');feed('SPRINGBOARD');split('DIVING BOARD');tap('W')}
  tap('N')
  if(access==='air'){tap('tank');tap('E');tap('S');feed('AQUARIUM');split('FISH TANK');tap('N');tap('W');join('TANK','AIR')}
  tap('E');tap('bridge')
  assert.equal(!!s.v.clearBridge,false)
  if(roof)tap('deckhouse','LOW')
  else tap('bridge','HIGH')
  assert.ok(s.v.clearBridge)
  assert.ok(!s.v.clearBell)
  if(lift==='pump')tap('bell','DIVING')
  if(lift==='grow')tap('porter','GIANT')
  assert.ok(s.v.clearBell)
  if(access==='bell'&&lift!=='pump')tap('secured','DIVING')
  if(access!=='bell'&&lift==='pump')assert.ok(s.splitAt(rooms.bridge.sites.secured).ok)
  if(access==='glass')join('GIANT','BOTTLE')
  assert.equal(tap(access==='bell'?'secured':'bell').film,'dive')
  tap('pelican')
  assert.equal(s.freeSource(rooms.hall.sites.launch),false)
  assert.equal(s.tile(rooms.hall.sites.launch).word,'MINIATURE LIFEBOAT')
  tap('launch')
  assert.ok(s.v.crowned)
  assert.equal(tap(direct?'rope':'S').film,'ascend')
  tap('S')
  const size=alt?'HUGE':'GIANT',shrink=alt?'MODEL':'MINIATURE'
  if(alt){feed('GIANT');feed('MINIATURE')}
  if(access!=='glass')join(size,'BOTTLE')
  tap('S');tap('N')
  assert.ok(s.v.abdicated)
  if(alt){tap('steamer');tap('wool');split('STEEL WOOL');tap('S');tap('steamer','STEEL')}
  tap('dock',size+' BOTTLE')
  tap('captain')
  assert.ok(s.v.boarded)
  tap('steamer',shrink)
  assert.ok(s.v.loaded)
  assert.equal(s.room,'quay')
  tap('dock')
  assert.ok(s.v.landed&&!s.v.repaired)
  tap('skipper')
  assert.ok(!events.some(event=>event.end))
  tap('keeper')
  tap('meal');split('MEATBALLS')
  if(alt){
   const copy=decodeVenice(encodeVenice(s))
   for(const game of [copy,s]){
    assert.ok(game.splitAt(rooms.light.sites.landing).ok)
    assert.ok(game.world.held('STEEL'))
   }
  }
  tap('landing')
  if(!alt){tap('wool');split('STEEL WOOL')}
  join('STEEL','BALLS')
  tap('shaft');tap('S');tap('keeper','DRAWING')
  tap('landing');tap('shaft','RING');tap('shaft','STEEL BALLS')
  assert.ok(!s.v.repaired)
  tap('S');tap('linaLight','STEEL BALLS')
  assert.ok(s.v.repaired)
  tap('skipper')
  assert.equal(events.at(-1).end,true)
  assert.deepEqual(events.filter(e=>e.film).map(e=>e.film),['dive','ride','ascend','board','load','sail','reunion','cutRing','installRing','fitRing','ending'])
  for(const copy of [s,decodeVenice(encodeVenice(s))]){
   copy.keepExploring()
   assert.ok(!copy.flags.boarded&&!copy.flags.loaded&&!copy.flags.confirmed)
   assert.ok(copy.world.held(shrink))
   assert.ok(copy.world.held(size+' BOTTLE'))
   assert.deepEqual(decodeVenice(encodeVenice(copy))?.save(),copy.save())
  }
  runs++
 }
 assert.equal(runs,24)
})

test('the first witness ends the reign, even without seeing the film',()=>{
 const {s,tap,feed,split,events}=run()
 tap('S');tap('master')
 assert.equal(tap('mate').dialogue,scenes.suspicion)
 assert.ok(s.v.crowned)
 tap('N');tap('W');tap('board');tap('E');feed('SPRINGBOARD');split('DIVING BOARD');tap('W')
 tap('N');tap('E');tap('bridge');tap('deckhouse','LOW')
 tap('bell','DIVING');tap('secured');tap('walrus')
 assert.ok(s.flags.awakeWalrus&&!s.v.abdicated&&!s.flags.awakeBill)
 tap('S');tap('S');tap('S')
 assert.equal(events.filter(e=>e.dialogue===scenes.abdicate).length,1)
})
test('the scout can return with GIANT and keep playing',()=>{
 const {raceFromQuay,s,tap,join,split,held}=run()
 raceFromQuay();tap('E');tap('E');tap('S');tap('bottle');tap('N')
 join('BOTTLE','GIANT');tap('gauge','GIANT BOTTLE')
 assert.equal(s.room,'light')
 assert.ok(s.visit(98,held('GIANT BOTTLE')).ok)
 assert.equal(s.visit(edges.S,null).ok,false)
 assert.equal(s.room,'light')
 assert.ok(s.visit(98,null).ok)
 tap('S');assert.equal(s.room,'post');split('GIANT BOTTLE');held('GIANT')
})
test('pick the arch, the trapped cabin and the moved cabin at their visible locations',()=>{
 const sites=rooms.bridge.sites
 for(const [x,y,clear,id] of [[144,72,false,'bridge'],[144,105,false,'deckhouse'],[265,89,true,'museum'],[175,138,true,'bell']]){
  assert.equal(hitPort('bridge',x,y,null,{bridge:'LOW BRIDGE',clearBridge:clear}),sites[id])
 }
})

test('finding a witness first cannot make a missing bear abdicate from another room',()=>{
 const {s,tap,feed,split,events}=run()
 tap('W');tap('board');tap('E');feed('SPRINGBOARD');split('DIVING BOARD');tap('W')
 tap('N');tap('E');tap('bridge');tap('deckhouse','LOW')
 tap('bell','DIVING');tap('secured');tap('walrus');tap('S');tap('S')
 assert.ok(!s.flags.abdicated&&!s.flags.honoured)
 assert.match(s.goal,/Find the bear/)
 tap('S')
 assert.deepEqual(events.filter(e=>e.dialogue).map(e=>e.dialogue),[scenes.wakeWalrus,scenes.early])
 tap('N');tap('S')
 assert.equal(events.filter(e=>e.dialogue).length,2)
})

test('meeting the pilot first does not skip his next conversation',()=>{
 const first=run(),later=run()
 first.tap('pilot');first.tap('pilot')
 for(const game of [first,later]){game.tap('S');game.tap('N')}
 assert.deepEqual(first.tap('pilot').dialogue,later.tap('pilot').dialogue)
 assert.notDeepEqual(first.tap('pilot').dialogue,later.events.at(-1).dialogue)
})

test('loose adjectives stay in the pack, but giant is also a concrete noun',()=>{
 const {raceFromQuay,s,tap,split,join,held}=run()
 tap('S');tap('heels');split('HIGH HEELS')
 const high=held('HIGH')
 assert.equal(s.visit(98,high).ok,false)
 assert.equal(s.world.apply([[high,'tile:palace:98']]),false)
 tap('N');raceFromQuay();tap('E')
 assert.ok(s.visit(98,held('GIANT')).ok)
 assert.equal(s.tile(98).word,'GIANT')
 assert.ok(s.visit(98,null).ok)
 join('HIGH','GIANT')
 assert.ok(s.visit(98,held('HIGH GIANT')).ok)
 assert.deepEqual(decodeVenice(encodeVenice(s))?.save(),s.save())
})

test('the two streets loop back and an ordinary steamer boards and disembarks',()=>{
 const {s,tap,feed,split,join,held}=run()
 tap('steamer')
 assert.equal(s.room,'deck')
 tap('horn');tap('horn','AIR HORN')
 assert.notEqual(s.pos,rooms.deck.sites.horn)
 tap('S');tap('W');tap('N');tap('tank');tap('E');tap('S');feed('AQUARIUM');split('FISH TANK');tap('N');tap('W')
 tap('E');tap('S');tap('E');tap('S');tap('bottle')
 tap('W');tap('N')
 assert.equal(s.room,'quay')
 join('FISH','BOTTLE');split('FISH BOTTLE')
 held('FISH');held('BOTTLE')
})

function fishInBottle(){
 const game=run(),{raceFromQuay,tap,feed,split,join}=game
 raceFromQuay();tap('N');tap('tank');tap('E');tap('S');feed('AQUARIUM');split('FISH TANK');tap('N');tap('W');join('GIANT','FISH')
 tap('S');tap('E');tap('E');tap('S');tap('bottle')
 join('GIANT FISH','BOTTLE')
 return game
}
test('an occupied container splits at the seam used to craft it, including after a save',()=>{
 const {s}=fishInBottle()
 const copy=decodeVenice(encodeVenice(s))
 assert.ok(copy.split(copy.world.held('GIANT FISH BOTTLE')).ok)
 assert.ok(copy.world.held('GIANT FISH')&&copy.world.held('BOTTLE'))
})

test('empty optical fixtures do not take control of the game',()=>{
 const {s,tap}=run()
 tap('E')
 const result=s.visit(rooms.post.sites.gauge,null)
 assert.equal(result.film,undefined)
 assert.equal(s.room,'post')
 assert.equal(s.nextScene(),undefined)
})

test('neighbours and street furniture leave every entrance and service accessible',async()=>{
 const {neighbours,surfaces,districts}=await import('./venice-streets.js')
 for(const [room,data] of Object.entries(rooms)){
  const s=new Venice()
  if(room==='palace')s.exit('S')
  else s.travel(room,room==='baths'?88:97)
  assert.ok(s.walkable(s.pos),room)
  for(let n=60;n<135;n++)if(s.walkable(n)){
   assert.ok(s.route(n),room+' unreachable floor '+n)
   assert.equal(hitPort(room,n%15*32+16,Math.floor(n/15)*32+16,k=>s.tile(k),s.v),n,room+' covered floor '+n)
  }
  assert.equal(new Set(data.obstacles).size,data.obstacles.length,room)
  for(const [dir,n] of Object.entries(edges))if(data[dir])assert.ok(s.route(n),room+' '+dir)
  for(const [id,n] of Object.entries(data.sites)){
   if(data.obstacles.includes(n)){
    // A moored craft is in the water, but must be operable from dry land.
    const pool=districts[room].some(([kind,x,y,w,h])=>kind==='pool'&&n%15>=x&&n%15<x+w&&Math.floor(n/15)>=y&&Math.floor(n/15)<y+h)
    assert.ok(pool&&id==='launch',room+' '+id)
    assert.ok(s.route(n,1))
   }
   if(!s.active(id))continue
   assert.ok(s.route(n),room+' '+id)
   if(neighbours[id]){
    assert.equal(s.visit(n).dialogue[0][0],id)
    assert.equal(s.label(n),neighbours[id][3])
    assert.deepEqual(decodeVenice(encodeVenice(s))?.save(),s.save())
   }
   if(surfaces[id]){
    const word=s.tile(n).word
    assert.ok(s.visit(n,null).ok,word)
    assert.ok(!s.walkable(n),word)
    assert.ok(s.visit(n,s.world.held(word)).ok,word)
    assert.equal(s.tile(n).word,word)
   }
  }
 }
})

test('turning a moored bottle into a new noun frees the berth and survives a password',()=>{
 const {s,tap,feed,split,held}=run()
 tap('E');tap('S');tap('bottle');tap('N');tap('W')
 tap('dock','BOTTLE')
 tap('W');tap('N');tap('tank');tap('E');tap('S');feed('AQUARIUM');split('FISH TANK');tap('N');tap('W');tap('S');tap('E')
 tap('dock','FISH')
 assert.equal(s.v.docked,false)
 held('FISH BOTTLE')
})

test('in-place split respects a crafted seam and leaves the physical part where it was',()=>{
 const {s,tap,split,held}=fishInBottle()
 tap('bottle','GIANT FISH BOTTLE')
 const n=rooms.glassworks.sites.bottle
 assert.ok(s.splitAt(n).ok)
 assert.equal(s.tile(n).word,'BOTTLE')
 held('GIANT FISH')
 split('GIANT FISH')
 tap('bottle','GIANT')
 assert.equal(s.tile(n).word,'GIANT BOTTLE')
 tap('bottle')
 held('GIANT BOTTLE')
})

function bottleTrip(){
 const game=run(),{raceFromQuay,tap,join}=game
 raceFromQuay()
 tap('E');tap('E');tap('S');tap('bottle')
 join('GIANT','BOTTLE')
 return game
}
test('Lina rides alone or with the pie, comes ashore once and stays for the next round',()=>{
 for(const together of [true,false]){
  const {s,tap,events,held}=bottleTrip()
  if(together)tap('beppe','GIANT BOTTLE')
  tap('N');tap('W');tap('lina','GIANT BOTTLE')
  assert.equal(s.actor('lina'),undefined)
  tap('E')
  const result=tap('gauge','GIANT BOTTLE')
  assert.equal(result.film,'scout')
  assert.equal(result.cast.linaAboard,true)
  assert.equal(s.actor('linaLight'),'lina')
  assert.equal(events.filter(x=>x.film==='reunion').length,1)
  assert.equal(!!s.flags.pieSent,together)
  if(together)held('DISH')
  assert.equal(tap('S').film,'home')
  tap('W')
  assert.equal(s.actor('lina'),undefined)
 }
})
test('pack, remove, reload, post and undo a birthday parcel without losing any words',()=>{
 const {s,tap,split,join,held,events}=bottleTrip()
 assert.equal(tap('pie').dialogue,scenes.loadPie)
 join('PIE DISH','GIANT BOTTLE')
 split('GIANT BOTTLE')
 split('BOTTLE')
 held('PIE DISH')
 join('BOTTLE','GIANT');join('GIANT BOTTLE','PIE DISH')
 split('GIANT BOTTLE')
 tap('N')
 assert.equal(tap('postmistress','BOTTLE').film,'parcel')
 assert.equal(events.at(-2).dialogue,scenes.smallPie)
 assert.equal(events.at(-1).dialogue,scenes.returnDish)
 held('MEATBALLS')
 held('DISH')
 assert.equal(s.room,'post')
 assert.ok(s.action('undo').ok)
 assert.ok(s.flags.pieLoaded&&!s.flags.pieSent)
 assert.equal(tap('gauge').film,'parcel')
})
test('a gilded or abandoned lunch never materialises aboard the steamer',()=>{
 for(const gild of [true,false]){
  const {raceFromQuay,tap,feed,split,join,s,events}=run()
  raceFromQuay()
  tap('board');tap('E');feed('SPRINGBOARD');split('DIVING BOARD');tap('W');tap('E');tap('N')
  tap('bridge');tap('deckhouse','LOW');tap('bell','DIVING')
  tap('secured');tap('pelican');tap('launch');tap('S');tap('S')
  tap('S');tap('E')
  if(gild)tap('pie','GOLD')
  else{
   tap('pie')
   assert.ok(s.visit(6*15+7,s.world.held('PIE DISH')).ok)
  }
  tap('bottle');join('BOTTLE','GIANT')
  tap('N');tap('W');tap('dock','GIANT BOTTLE');tap('captain')
  tap('steamer','MINIATURE')
  assert.ok(!tap('dock').cast.pieLoaded)
  assert.ok(!events.some(e=>[scenes.pieAboard,scenes.fullShare].includes(e.dialogue)))
 }
})

test('after Lina goes home the twins can share a miniature parcel and return its adjective',()=>{
 const {tap,feed,split,join,held,events}=bottleTrip()
 tap('N');tap('W');tap('lina','GIANT BOTTLE')
 tap('E');tap('postmistress','GIANT BOTTLE');tap('S');tap('W')
 tap('W');tap('board');tap('E');feed('SPRINGBOARD');split('DIVING BOARD');tap('W');tap('E');tap('N')
 tap('bridge');tap('deckhouse','LOW');tap('bell','DIVING')
 tap('secured');tap('pelican');tap('launch');tap('S');tap('S')
 tap('E');tap('S');tap('pie')
 split('GIANT BOTTLE')
 join('MINIATURE','PIE DISH')
 join('BOTTLE','MINIATURE PIE DISH')
 tap('N');tap('gauge','BOTTLE')
 assert.equal(events.at(-1).dialogue,scenes.tinyShare)
 split('MINIATURE DISH')
 held('MINIATURE');held('DISH');held('BOTTLE')
 assert.equal(events.filter(x=>x.dialogue===scenes.reunion).length,1)
})

test('every palace conversation order, repeats and reentry leave the bear posing until a witness is freed',()=>{
 function visitAll(order,remaining){
  if(remaining.length){
   for(const id of remaining)visitAll([...order,id],remaining.filter(other=>other!==id))
   return
  }
  const {s,tap,feed,events}=run()
  tap('S')
  for(const id of order){
   tap(id);tap(id)
   assert.ok(s.v.crowned,order.join(' '))
  }
  tap('N');tap('S')
  assert.equal(s.actor('mate'),'king')
  assert.equal(s.actor('mateHome'),undefined)
  assert.equal(events.filter(e=>e.dialogue===scenes.suspicion).length,1)
  assert.notEqual(tap('mate').dialogue,scenes.suspicion)
  assert.ok(!events.some(e=>e.dialogue?.some(([,line])=>/abdicate|solid gold|king himself/i.test(line))))
 }
 visitAll([],['mate','master','gilder','vera'])
})

test('Beppe names his customer and Tino accepts her present directly, with or without Lina',()=>{
 for(const together of [false,true]){
  const {s,tap,held}=bottleTrip()
  assert.equal(tap('pie').dialogue,scenes.loadPie)
  tap('N');tap('W')
  assert.equal(tap('lina','PIE DISH').dialogue,scenes.showPie)
  if(together)tap('lina','GIANT BOTTLE')
  tap('E');tap('gauge','GIANT BOTTLE')
  assert.equal(tap('keeper','PIE DISH').dialogue,together?scenes.fullShare:scenes.birthday)
  assert.ok(s.flags.pieSent)
  held('DISH')
  assert.ok(s.action('undo').ok)
  held('PIE DISH')
  assert.ok(!s.flags.pieSent)
 }
})

test('the lair lesson works before introductions, reverses and survives saves',()=>{
 const {s,tap,held,split}=run()
 tap('W');tap('N');tap('W')
 tap('skull')
 const result=tap('saurus','SKULL')
 assert.deepEqual(result.exchange,{from:'SKULL',to:'CRANIUM'})
 assert.equal(result.effect,'feast')
 assert.ok(s.v.fed)
 assert.ok(!s.world.held('SKULL'))
 held('CRANIUM')
 tap('saurus','CRANIUM')
 held('SKULL')
 tap('E');tap('starfish');tap('W')
 tap('saurus','STARFISH');split('SEA STAR')
 const before=held('STAR')
 assert.ok(tap('saurus','STAR').dialogue)
 assert.equal(held('STAR').id,before.id)
})

test('synonym detours support new seams, adjectives and reversal',()=>{
 const {tap,held,split,join,raceFromQuay}=run()
 raceFromQuay()
 split('PLASTIC TROPHY')
 tap('board');tap('E');tap('steamer');tap('case');tap('S')
 tap('S');tap('heels');split('HIGH HEELS');tap('N')
 tap('W');tap('N');tap('W')
 const offer=w=>tap('saurus',w)
 offer('HIGH');held('STONED')
 offer('TROPHY');offer('SPRINGBOARD');split('DIVING BOARD')
 offer('BOARD');offer('PLANK');join('CUP','BOARD');split('CUPBOARD')
 offer('SUITCASE');split('TRAVELLING BAG')
 join('TRAVELLING','CUP');held('TRAVELLING CUP')
 tap('skull');join('STONED','SKULL');held('STONED SKULL')
})

test('early birthday parcel provides material but never replaces the machinist',()=>{
 const {s,tap,split,join,events,held}=bottleTrip()
 tap('pie');join('PIE DISH','GIANT BOTTLE');split('GIANT BOTTLE')
 tap('N');tap('gauge','BOTTLE');split('MEATBALLS')
 assert.ok(!s.tile(rooms.light.sites.meal,'light'))
 tap('W');tap('steamer');tap('wool');split('STEEL WOOL')
 join('BALLS','STEEL')
 tap('shaft');tap('S');tap('lina','STEEL BALLS')
 tap('lina');tap('lina','DRAWING');tap('lina','STEEL BALLS')
 assert.ok(!s.v.repaired&&!s.v.scouted&&!s.v.cut&&!s.v.ring)
 held('DRAWING');held('STEEL BALLS')
 join('GIANT','BOTTLE');tap('E');tap('gauge','GIANT BOTTLE')
 tap('keeper');tap('keeper','STEEL BALLS');assert.ok(!s.v.cut)
 tap('keeper','DRAWING');held('RING');assert.ok(!s.v.ring)
 tap('S');tap('W');tap('steamer');tap('shaft','RING')
 tap('S');tap('lina','STEEL BALLS')
 assert.ok(s.v.repaired)
 assert.ok(!s.world.held('STEEL BALLS'))
 assert.deepEqual(events.filter(e=>['cutRing','installRing','fitRing'].includes(e.film)).map(e=>e.film),['cutRing','installRing','fitRing'])
 s.action('undo')
 assert.ok(!s.v.repaired)
 held('STEEL BALLS')
})

test('Tino can request a drawing before meeting Lina and fit after she rides back down',()=>{
 const {s,tap,split,join}=bottleTrip()
 tap('N');tap('gauge','GIANT BOTTLE')
 tap('keeper')
 assert.ok(s.v.askedRepair&&!s.v.ring)
 tap('meal');split('MEATBALLS')
 tap('S');tap('W');tap('steamer');tap('shaft');tap('wool')
 assert.ok(!s.v.ring&&s.v.traced)
 split('STEEL WOOL');join('STEEL','BALLS')
 tap('S');tap('lina','GIANT BOTTLE');tap('E');tap('gauge','GIANT BOTTLE')
 tap('keeper','DRAWING');tap('linaLight','STEEL BALLS')
 assert.ok(!s.v.repaired&&s.world.held('STEEL BALLS'))
 tap('linaLight','GIANT BOTTLE');tap('W');tap('steamer');tap('shaft','RING');tap('S');tap('lina','STEEL BALLS')
 assert.ok(s.v.repaired)
})

test('asking Lina for help repeatedly never commissions parts or replays the inspection',()=>{
 const {s,tap,events}=run()
 tap('lina')
 assert.ok(events.some(e=>e.inspection))
 events.length=0
 tap('lina')
 assert.ok(!events.some(e=>e.inspection||e.film))
 assert.deepEqual(s.hand,[])
 assert.ok(!s.v.traced&&!s.v.cut&&!s.v.ring&&!s.v.repaired)
 tap('steamer');tap('shaft')
 assert.equal(s.hand[0].word,'DRAWING')
 tap('shaft');tap('S');tap('lina','DRAWING')
 assert.deepEqual(s.hand.map(i=>i.word),['DRAWING'])
 assert.ok(!s.v.cut&&!s.v.ring&&!s.v.repaired)
})
