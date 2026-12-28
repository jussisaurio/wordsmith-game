import {takeQuick,takeDiving} from './tools/venice-route.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Venice} from './venice-engine.js'
import {rooms,hitPort} from './venice-map.js'
import {encodeVenice,decodeVenice} from './venice-password.js'
import {scenes} from './venice-lines.js'
import {heat} from './venice-race.js'

const {board,flag,alba,ida}=rooms.baths.sites
const {bridge,deckhouse,haul,porter,bell,secured}=rooms.bridge.sites

function baths(){
 const s=new Venice()
 s.travel('baths',88)
 return s
}
function free(s){
 s.travel('bridge',127)
 assert.ok(s.visit(bridge).ok)
 assert.ok(s.visit(deckhouse,s.world.held('LOW')).ok)
 assert.ok(s.flags.clearBridge)
 assert.ok(!s.flags.clearBell)
}
const trophy='GIANT PLASTIC TROPHY'
function prepare(s){
 s.travel('deck',127)
 assert.ok(s.splitAt(rooms.deck.sites.glue).ok)
 s.travel('glassworks',67)
 takeQuick(s)
 s.travel('baths',88)
 assert.ok(s.visit(alba,s.world.held('QUICK')).ok)
 assert.ok(s.visit(alba,s.world.held('SUPER')).ok)
 assert.equal(s.tile(alba).word,'SUPER QUICK ALBA')
}

test('the blocks, board and flag are reachable from both doors without entering the pool',()=>{
 const s=baths()
 for(s.pos of [67,88]){
  for(const n of [board,alba,ida,flag])assert.ok(s.route(n))
  for(let x=1;x<7;x++)for(let y=5;y<=8;y++)assert.equal(s.walkable(x+15*y),false)
 }
 const hit=(x,y)=>hitPort('baths',x,y,n=>s.tile(n),s.v)
 assert.equal(hit(144,170),board)
 assert.equal(hit(240,176),alba)
 assert.equal(hit(240,240),ida)
 assert.equal(hit(304,208),flag)
})

test('Alba must win a heat to award the trophy. Undo restores the start and permits a retry',()=>{
 const s=baths()
 assert.ok(s.visit(board).ok)
 for(let i=0;i<2;i++)assert.equal(s.visit(flag).outcome,'ida')
 prepare(s)
 const before=s.save()
 assert.ok(!s.flags.prize&&!s.world.held(trophy))
 assert.equal(s.visit(flag).outcome,'sisters')
 assert.equal(s.flags.prize,true)
 assert.ok(s.world.held(trophy))
 assert.ok(s.action('undo').ok)
 assert.deepEqual(s.save(),before)
 assert.equal(s.visit(flag).outcome,'sisters')
 assert.ok(s.world.held(trophy))
})

test('rematches after splitting and restoring the prize never duplicate it',()=>{
 const s=baths()
 prepare(s)
 assert.equal(s.visit(flag).outcome,'sisters')
 assert.equal(s.visit(flag).outcome,'sisters')
 assert.ok(s.split(s.world.held(trophy)).ok)
 const copy=decodeVenice(encodeVenice(s))
 assert.equal(copy.flags.prize,true)
 assert.ok(copy.splitAt(alba).ok)
 assert.equal(copy.visit(flag).outcome,'ida')
 assert.ok(copy.visit(alba,copy.world.held('SUPER QUICK')).ok)
 assert.equal(copy.visit(flag).outcome,'sisters')
 assert.deepEqual(copy.hand.map(i=>i.word).sort(),['GIANT','PLASTIC TROPHY','SILVER'])
})

test('the porter borrows GIANT from the prize and returns it even on a retry',()=>{
 const s=baths()
 prepare(s)
 assert.equal(s.visit(flag).outcome,'sisters')
 assert.ok(s.split(s.world.held(trophy)).ok)
 free(s)
 assert.equal(s.visit(haul).strain,true)
 assert.ok(!s.flags.clearBell)
 for(let attempt=0;attempt<2;attempt++){
  assert.equal(s.visit(porter,s.world.held('GIANT')).lifter,'GIANT')
  assert.ok(s.world.held('GIANT'))
  assert.ok(s.flags.clearBell)
  assert.equal(s.tile(secured).word,'BELL')
  if(!attempt){
   assert.ok(s.action('undo').ok)
   assert.ok(!s.flags.clearBell)
   assert.equal(s.tile(bell).word,'BELL')
  }
 }
})

test('a submerged diving bell rises on the same edit. Undo restores both the loose word and cracked bell',()=>{
 const s=baths()
 takeDiving(s)
 free(s)
 const result=s.visit(bell,s.world.held('DIVING'))
 assert.ok(result.refit)
 assert.equal(s.tile(secured).word,'DIVING BELL')
 assert.ok(s.flags.clearBell)
 s.action('undo')
 assert.ok(s.world.held('DIVING'))
 assert.ok(!s.flags.clearBell)
 assert.equal(s.tile(bell).word,'BELL')
 assert.ok(s.visit(bell,s.world.held('DIVING')).ok)
 assert.ok(s.splitAt(secured).ok)
 assert.equal(s.tile(secured).word,'BELL')
 assert.ok(s.world.held('DIVING'))
})

test('the museum blocks the stairs before the porter can rig the fallen bell',()=>{
 const s=new Venice()
 s.travel('bridge',127)
 const hit=(x,y)=>hitPort('bridge',x,y,n=>s.tile(n),s.v)
 assert.equal(s.site(haul),undefined)
 assert.equal(hit(144,116),deckhouse)
 assert.equal(s.visit(hit(144,116)).dialogue[0][0],'bruna')
 assert.equal(s.visit(hit(176,149)).dialogue[0][0],'porter')
 assert.ok(!s.flags.clearBridge)
 s.visit(bridge)
 assert.equal(s.visit(deckhouse,s.world.held('LOW')).drift,true)
 assert.equal(s.site(haul),'haul')
 assert.equal(hit(240,102),rooms.bridge.sites.museum)
 assert.equal(hit(176,149),bell)
 assert.equal(s.visit(bell).dialogue[0][0],'porter')
 assert.ok(s.action('undo').ok)
 assert.equal(s.site(haul),undefined)
 assert.equal(hit(144,116),deckhouse)
})

test('QUICK only brings Alba within a stroke and either swimmer can give it back',()=>{
 const s=baths()
 assert.equal(s.visit(flag).outcome,'ida')
 s.travel('glassworks',67)
 takeQuick(s)
 assert.equal(s.canPlace('QUICK'),false)
 assert.equal(s.canPlace('SILVER'),true)
 s.travel('baths',88)
 for(const target of [ida,alba]){
  assert.ok(s.visit(target,s.world.held('QUICK')).ok)
  assert.ok(s.detachable(target))
  assert.ok(s.visit(target,null).dialogue)
  const race=s.visit(flag)
  assert.equal(race.outcome,'ida')
  assert.equal(race.dialogue,target===alba?scenes.closeRace:scenes.ida)
  const {first,second}=heat(s)
  assert.equal((second*100).toFixed(1),target===ida?'20.0':'32.0')
  assert.equal((first*100).toFixed(1),target===alba?'33.0':'52.8')
  assert.equal(first>second&&first-second<.02,target===alba)
  assert.ok(!s.flags.prize&&!s.world.held(trophy))
  assert.ok(s.splitAt(target).ok)
 }
 assert.ok(s.visit(alba,s.world.held('SILVER')).ok)
 assert.equal(s.visit(flag).outcome,'ida')
 assert.ok(s.splitAt(alba).ok)
 assert.ok(s.combine(s.world.held('QUICK'),s.world.held('SILVER')).ok)
 assert.ok(s.world.held('QUICKSILVER'))
})

test('SUPER QUICK can be reclaimed from either swimmer and restored to both sources',()=>{
 const s=baths()
 prepare(s)
 assert.ok(s.splitAt(alba).ok)
 assert.equal(s.tile(alba).word,'ALBA')
 assert.ok(s.visit(ida,s.world.held('SUPER QUICK')).ok)
 assert.equal(heat(s).second,.16)
 assert.equal(s.visit(flag).dialogue,scenes.ida)
 assert.ok(s.splitAt(ida).ok)
 assert.ok(s.split(s.world.held('SUPER QUICK')).ok)
 s.travel('deck',127)
 const {glue}=rooms.deck.sites
 const hit=(x,y)=>hitPort('deck',x,y,n=>s.tile(n),s.v)
 assert.equal(hit(112,208),glue)
 assert.notEqual(hit(129,208),glue)
 assert.equal(s.tile(glue).word,'GLUE')
 assert.ok(s.visit(glue,s.world.held('SUPER')).ok)
 assert.ok(s.world.held('SUPERGLUE'))
 s.travel('glassworks',67)
 assert.ok(s.combine(s.world.held('QUICK'),s.world.held('SILVER')).ok)
 s.travel('lair',88)
 assert.ok(s.visit(rooms.lair.sites.saurus,s.world.held('QUICKSILVER')).ok)
 s.travel('glassworks',67)
 assert.ok(s.visit(rooms.glassworks.sites.amalgam,s.world.held('MERCURY')).ok)
 assert.ok(s.world.held('MERCURY THERMOMETER'))
})

test('dialogue uses the current word without changing speaker identity',()=>{
 const s=baths()
 s.travel('glassworks',67)
 takeQuick(s)
 s.travel('baths',88)
 for(const target of [ida,alba]){
  const id=s.actor(s.site(target)),original=s.speaker(id)
  for(const trait of ['SILVER','QUICK']){
   assert.ok(s.visit(target,s.world.held(trait)).ok)
   const current=s.speaker(id)
   assert.equal(current.id,id)
   assert.equal(current.word,s.tile(target).word)
   assert.equal(current.speaker.toUpperCase(),current.word)
   assert.ok(s.splitAt(target).ok)
   assert.deepEqual(s.speaker(id),original)
  }
 }
})
