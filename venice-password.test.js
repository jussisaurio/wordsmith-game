import {takeQuick} from './tools/venice-route.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Venice} from './venice-engine.js'
import {prize} from './venice-rules.js'
import {rooms} from './venice-map.js'
import {pack,square,slot} from './town-world.js'
import {encodeVenice,decodeVenice} from './venice-password.js'

function roundtrip(game){
 const code=encodeVenice(game)
 assert.ok(code.startsWith('V1.'))
 const restored=decodeVenice(code)
 assert.deepEqual(restored?.save(),game.save())
 assert.equal(encodeVenice(restored),code)
 return restored
}
test('Venice saves the cleared bridge and portable word seams',()=>{
 const game=roundtrip(new Venice())
 game.travel('bridge',127)
 const {bridge,deckhouse}=rooms.bridge.sites
 game.visit(bridge)
 game.visit(deckhouse,game.world.held('LOW'))
 assert.ok(game.flags.clearBridge)
 game.travel('palace',127)
 game.visit(rooms.palace.sites.heels)
 game.split(game.world.held('HIGH HEELS'))
 game.travel('deck',97)
 game.visit(rooms.deck.sites.horn,game.world.held('HIGH'))
 game.visit(rooms.deck.sites.horn)
 const copy=roundtrip(game)
 const horn=copy.world.held('HIGH AIR HORN')
 assert.ok(Object.isFrozen(horn.parts))
 assert.ok(copy.split(horn).ok)
 assert.ok(!roundtrip(copy).flags.clearBell)
})
test('Venice rejects malformed codes, surplus words and inaccessible squares even with a valid checksum',()=>{
 const code=encodeVenice(new Venice())
 for(const bad of [null,'','V1.!!',code.slice(0,-1),code+'a','W3.'+code.slice(3)])assert.equal(decodeVenice(bad),null)
 const game=new Venice()
 const horn=game.tile(rooms.deck.sites.horn,'deck')
 for(const edit of [['AIR',pack],[horn,square('bridge',1)],[horn,square('quay',rooms.quay.sites.pilot)],[game.tile(rooms.quay.sites.steamer),pack]]){
  const [source,location]=edit
  assert.ok(game.commit([[source.id?game.world.byId(source.id):source,location]]).ok)
  assert.equal(decodeVenice(encodeVenice(game)),null)
  game.action('undo')
 }
})

test('the original Venice entry password loses the retired candle but keeps the ship',()=>{
 const s=decodeVenice('V1.AGEAAA8OAUcCAmUJA8YBAwTIAQQF2AEFBvMBBgftAgcI9AIICYkEDwqZBQoLoAULDKoFDA2vBg0OtQYOAACumB00')
 assert.equal(s?.v.steamer,'STEAMER')
 assert.ok(!s.world.all().some(i=>i.word.includes('CANDLE')))
 roundtrip(s)
})

const oldRide='V1.AEOjAgAAFQ8BRwIE2QEFBe0CBwb0AggHmQUKCOIICwn3CQ8KhgsMC40LCQ39AQ4OxgEUEMsBABMEEUEkEgAjFAAmBxQTABMEJCMQJgQTIxAmTGqyVA'
test('a quay ride and register from V1 return both kings to their plinths',()=>{
 const s=decodeVenice(oldRide)
 assert.ok(s?.flags.dotRide)
 assert.equal(s.tile(rooms.hall.sites.pelican,'hall').word,'PELICAN')
 assert.equal(s.tile(rooms.hall.sites.walrus,'hall').word,'GOLD WALRUS')
 assert.ok(!s.world.all().some(i=>i.word.includes('SQUID')||i.word.includes('GIANT')))
 assert.ok(s.world.held('MINIATURE'))
 roundtrip(s)
})

test('race results and a gilded diving bell survive a save with one DIVING',()=>{
 const s=decodeVenice(oldRide)
 const board=s.tile(rooms.baths.sites.board,'baths')
 assert.ok(s.take(board).ok)
 assert.ok(s.split(s.world.held('DIVING BOARD')).ok)
 for(const modifier of ['DIVING','GOLD']){
  assert.ok(s.alter(s.tile(rooms.bridge.sites.secured,'bridge'),s.world.held(modifier)).ok)
  roundtrip(s)
 }
 assert.equal(s.v.bell,'GOLD DIVING BELL')
 s.flags.race='ida'
 roundtrip(s)
 assert.ok(s.commit([['DIVING',pack]]).ok)
 assert.equal(decodeVenice(encodeVenice(s)),null)
})

test('boarding requires the crew on the quay and loading requires a miniature ship',()=>{
 const s=decodeVenice(oldRide)
 const invalid=()=>assert.equal(decodeVenice(encodeVenice(s)),null)
 s.flags.boarded=true
 invalid()
 Object.assign(s.flags,{abdicated:true,honoured:true,passage:true})
 invalid()
 const bottle=s.tile(rooms.glassworks.sites.bottle,'glassworks')
 assert.ok(s.commit([[bottle,square('quay',rooms.quay.sites.dock)]]).ok)
 s.flags.loaded=true
 invalid()
 assert.ok(s.alter(s.tile(rooms.quay.sites.steamer),s.world.held('MINIATURE')).ok)
 roundtrip(s)
 delete s.flags.boarded
 invalid()
 s.flags.boarded=true
 s.travel('bridge',127)
 invalid()
})

test('abdication after the gilder speaks can precede both witnesses',()=>{
 const s=new Venice()
 Object.assign(s.flags,{abdicated:true,honoured:true})
 roundtrip(s)
 delete s.flags.honoured
 assert.equal(decodeVenice(encodeVenice(s)),null)
})

test('V1 returns the heels from the old clam chair and preserves the extracted giant',()=>{
 const s=decodeVenice('V1.BH-BgIAgAhMAFg4BRwIE2AEFBpkFCgjiCAsJ9wkPCoYLDAuNCwkMrwYNDbUGDg7GARQQywEAEwQRABcTABkVAAEYGggUEwATBBcYGRoAGBoIEwgHFxgZGgAYGl9IWcE')
 assert.deepEqual(s?.flags,{clearBridge:true,prize:true})
 assert.equal(s.tile(rooms.glassworks.sites.pie,'glassworks').word,'PIE DISH')
 const copy=roundtrip(s)
 assert.ok(copy.world.held('HEELS')&&copy.world.held('GIANT')&&copy.world.held('PLASTIC TROPHY'))
})
test('LOW on the former highchair returns to the pack',()=>{
 const s=decodeVenice('V1.An-AgIAgAAARDQFHAgTYAQUGmQUKCOIICwn3CQ8KhgsMC40LCQyvBg0NtQYODsYBFAPIAQQHugUHEAABEwgCFAATCAITCGGOek0')
 assert.ok(s?.world.held('LOW')&&s.world.held('HIGH HEELS'))
 roundtrip(s)
})
test('the retired swimmer leaves an unplayed canal race with its prize still available',()=>{
 const s=decodeVenice('V1.BFiAgIBgAAAAEhEBRwICxgEDA8gBBATYAQUF9AIIBpkFCgerBS0IugUHCckFLgriCAsL8wkqDPcJDw2ACgAoKQ6GCwwPjQsJEK8GDRG1Bg4AAP7BK8g')
 assert.ok(!s.flags.prize&&!s.flags.race)
 winRace(s)
 assert.ok(roundtrip(s).world.held(prize))
})
test('V1 keeps the extracted giant and a rematch cannot award a second trophy',()=>{
 const s=decodeVenice('V1.AX-AgIBgAAEAFBIBRwICxgEDA8gBBATYAQUF9AIIBpkFCgerBS0JyQUuCuIICwvzCSoM9wkPDYAKACgpDoYLDA-NCwkQrwYNEbUGDhIAFxP7ARgCFxgBFwxNJZg')
 assert.ok(s?.flags.prize&&s.world.held('GIANT')&&s.world.held('PLASTIC TROPHY'))
 assert.ok(!s.flags.race)
 const restored=roundtrip(s)
 winRace(restored)
 assert.ok(!roundtrip(restored).world.held(prize))
})
test('the prize flag accounts for exactly one complete set of prize words',()=>{
 const s=new Venice(),invalid=()=>assert.equal(decodeVenice(encodeVenice(s)),null)
 s.flags.race='sisters'
 invalid()
 s.flags.prize=true
 invalid()
 assert.ok(s.commit([[prize,pack]]).ok)
 roundtrip(s)
 assert.ok(s.commit([['PLASTIC',pack]]).ok)
 invalid()
})
test('cargo must be accounted for before and after the birthday delivery',()=>{
 const s=new Venice(),cargo=slot('post',rooms.post.sites.gauge,'cargo')
 const pie=s.tile(rooms.glassworks.sites.pie,'glassworks')
 assert.ok(s.commit([[pie,cargo]]).ok)
 const invalid=()=>assert.equal(decodeVenice(encodeVenice(s)),null)
 invalid()
 Object.assign(s.flags,{pieLoaded:true,linaAboard:true})
 roundtrip(s)
 s.flags.pieSent=true
 invalid()
 assert.ok(s.commit([[s.world.at(cargo),null],['DISH',pack]]).ok)
 delete s.flags.pieLoaded
 s.flags.linaHome=true
 invalid()
 delete s.flags.linaAboard
 roundtrip(s)
})
test('a second GOLD from an old save stays accessible outside the pack',()=>{
 const s=decodeVenice('V1.AEPjAgAAFhABRwIE2QEFBe0CBwb0AggHmQUKCOIICwn3CQ8KhgsMC40LCQ39ASUOxgEUEMsBABMEEUEkEgAjFAAmFfsBIwcUEwATBCQjECYEEyMQJs2Mnns')
 assert.ok(s?.world.held('GOLD'))
 const drop=s.world.all().find(i=>i.word==='GOLD'&&i.at!==pack)
 assert.ok(drop?.at.startsWith('tile:bridge:'))
 roundtrip(s)
})

test('neighbours remember recent conversations across a save',()=>{
 const s=new Venice()
 for(const id of ['lina','beppe','alba','ida','pia','bruna','vera']){
  s.talk(id)
  assert.ok(s.flags['talk-'+id])
 }
 roundtrip(s)
})

test('pre-canal drops and player reappear on land with the new stock',()=>{
 const s=decodeVenice('V1.AH6AgIBAAAAADw4BRwICxgEDA8gBBATYAQUF9AIIBpkFCge6BQcI4ggLCfcJDwqACgAoKQuGCwwM3QgJDa8GDQ61Bg4AAJgY34o')
 assert.ok(s.walkable(s.pos))
 const horn=s.world.all().find(i=>i.word==='AIR HORN')
 assert.match(horn.at,/^tile:market:/)
 assert.ok(!rooms.market.obstacles.includes(Number(horn.at.split(':')[2])))
 roundtrip(s)
})

function winRace(s){
 const {alba,ida,flag}=rooms.baths.sites
 s.travel('deck',97)
 assert.ok(s.splitAt(rooms.deck.sites.glue).ok)
 s.travel('glassworks',67)
 takeQuick(s)
 s.travel('baths',88)
 assert.ok(s.combine(s.world.held('SUPER'),s.world.held('QUICK')).ok)
 for(const [n,adj] of [[alba,'SUPER QUICK'],[ida,'SILVER']])assert.ok(s.visit(n,s.world.held(adj)).ok)
 assert.equal(s.visit(flag).outcome,'sisters')
}
test('a pre-glue winner keeps the prize and can improve QUICK ALBA for a rematch',()=>{
 const s=decodeVenice('V1.BFiAgICAAYAQAQAWEAFHAgLGAQMDyAEEBNgBBQX0AggGmQUKCeIICwv3CQ8MgAoAKCkNhgsMDo0LCQ-vBg0QtQYOE6sFACstFMkFACwuFQAAFwAvMAUrLAArLQAsLgAXAC8wAyssABcALzDgsTKu')
 const {alba,flag}=rooms.baths.sites
 assert.equal(s?.flags.race,'sisters')
 assert.ok(s.world.held(prize))
 assert.equal(s.tile(alba).word,'QUICK ALBA')
 assert.equal(s.visit(flag).outcome,'ida')
 const copy=roundtrip(s)
 copy.travel('deck',97)
 assert.equal(copy.tile(rooms.deck.sites.glue).word,'SUPERGLUE')
 assert.ok(copy.splitAt(rooms.deck.sites.glue).ok)
 copy.travel('baths',88)
 assert.ok(copy.visit(alba,copy.world.held('SUPER')).ok)
 const again=roundtrip(copy)
 assert.equal(again.visit(flag).outcome,'sisters')
 assert.equal(roundtrip(again).world.all().filter(i=>i.word===prize).length,1)
})
test('both finishes and the split prize survive round trips',()=>{
 const s=new Venice(),{alba,ida,flag}=rooms.baths.sites
 s.travel('baths',88)
 assert.equal(s.visit(flag).outcome,'ida')
 const restored=roundtrip(s)
 winRace(restored)
 const winner=roundtrip(restored)
 assert.equal(winner.tile(ida).word,'SILVER IDA')
 assert.ok(winner.split(winner.world.held(prize)).ok)
 assert.ok(winner.split(winner.world.held('PLASTIC TROPHY')).ok)
 const again=roundtrip(winner)
 assert.equal(again.visit(flag).outcome,'sisters')
 assert.ok(!roundtrip(again).world.held(prize))
 assert.ok(again.splitAt(alba).ok)
 const detached=roundtrip(again)
 assert.ok(detached.split(detached.world.held('SUPER QUICK')).ok)
 assert.ok(detached.world.held('SUPER')&&detached.world.held('QUICK'))
})

test('pre-repair drops and the player move clear of both workshops and the landing',()=>{
 const s=decodeVenice('V1.BmOQgIDAAQAAABQTAUcCAsYBAwPIAQQE2AEFBcYHCAbLBwA2HgerBS0IyQUuCdkHADofCuIINwvzCQA0NQzaBw8NgAoAKCkOiAsMD-gHCRDKBzERrwYNErUGDhOKC0IAAAS5NXw')
 assert.ok(s.walkable(s.pos))
 assert.equal(s.tile(rooms.deck.sites.wool,'deck').word,'STEEL WOOL')
 assert.equal(s.tile(rooms.light.sites.meal,'light').word,'MEATBALLS')
 for(const [room,names] of [['deck',['SKULL','SUITCASE']],['light',['BOTTLE','SUPERGLUE','AIR HORN','HIGH HEELS']]]){
  for(const name of names){
   const item=s.world.all().find(i=>i.word===name)
   assert.ok(item.at.startsWith('tile:'+room+':'))
   assert.ok(!Object.values(rooms[room].sites).includes(Number(item.at.split(':')[2])))
  }
 }
 roundtrip(s)
})

const formerEnding='V1.AEOjj4DcAYAQAB8WBNkBBQb0AggHmQUKCOIICwlJDwqGCwwLjQsJDbUGDg7GARQQywEAEwQRrwYkEgAjFYAKACgpFqQLMRfzCQA0NRirBS0ZyQUuGtoIADofG88MQhxHACYCHQAXHgAALzAKFBMAEwQkIxAmACYCFwAvMAYTIxAmFwAvMIOqZjY'
test('the former ending resumes loaded with the bottle enlarged for another crossing',()=>{
 const s=decodeVenice(formerEnding)
 assert.ok(s.flags.boarded&&s.flags.loaded&&!s.flags.confirmed)
 assert.equal(s.v.bottle,'GIANT BOTTLE')
 assert.equal(s.v.steamer,'MINIATURE STEAMER')
 roundtrip(s)
})

function repair(s){
 for(const [room,site] of [['deck','wool'],['light','meal']]){
  assert.ok(s.take(s.tile(rooms[room].sites[site],room)).ok)
 }
 for(const word of ['STEEL WOOL','MEATBALLS'])assert.ok(s.split(s.world.held(word)).ok)
 assert.ok(s.combine(s.world.held('STEEL'),s.world.held('BALLS')).ok)
 Object.assign(s.flags,{traced:true,cut:true,ring:true,askedRepair:true,briefed:true})
 roundtrip(s)
 s.flags.repaired=true
 assert.equal(decodeVenice(encodeVenice(s)),null)
 assert.ok(s.commit([[s.world.held('STEEL BALLS'),null]]).ok)
 roundtrip(s)
 delete s.flags.ring
 assert.equal(decodeVenice(encodeVenice(s)),null)
 s.flags.ring=true
}
test('repair accounts for the installed steel balls at either berth, independent of landing',()=>{
 repair(new Venice())
 const s=decodeVenice(formerEnding)
 const {steamer,dock}=rooms.quay.sites
 assert.ok(s.alter(s.tile(steamer)).ok)
 assert.ok(s.commit([[s.tile(steamer),square('light',rooms.light.sites.landing)],[s.tile(dock),pack]]).ok)
 delete s.flags.boarded
 delete s.flags.loaded
 Object.assign(s.flags,{scouted:true,linaHome:true,welcomed:true})
 s.travel('light',127)
 assert.equal(decodeVenice(encodeVenice(s)),null)
 s.flags.landed=true
 roundtrip(s)
 repair(s)
 delete s.flags.linaHome
 assert.equal(decodeVenice(encodeVenice(s)),null)
})
