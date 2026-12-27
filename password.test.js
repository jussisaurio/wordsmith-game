import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,tileItem} from './town-engine.js'
import {TownSession} from './town-interactions.js'
import {pack,inside} from './town-world.js'
import {checkpoint} from './town-checkpoints.js'
import {bindInventory,drive} from './tools/town-replay.js'
import {routeFor,cinemaRoute} from './tools/town-paths.js'
import {encodePassword,decodePassword} from './password.js'

function roundTrip(s){
 const code=encodePassword(s)
 const restored=decodePassword(code)
 assert.deepEqual(restored.world.snapshot(),s.world.snapshot())
 assert.deepEqual(restored,s)
 assert.equal(encodePassword(restored),code)
 return restored
}

test('resume after every input, including a moving crew, a loaded cart, the handover and the projector',()=>{
 let game=new TownSession()
 for(const input of [...routeFor(1),...cinemaRoute()]){
  const action=bindInventory(game.state,input)
  assert.ok(action&&drive(game,action),input.join(' '))
  game=new TownSession(roundTrip(game.state))
 }
 const s=game.state
 assert.equal(s.room,'cinema')
 assert.equal(s.tints,1)
 assert.equal(tileItem(s,s.sites.veniceEast.ned,'veniceEast')?.word,'TROUSER')
 assert.equal(tileItem(s,s.sites.venice.valet,'venice'),undefined)
})

test('dialogue, switch, return journey and different photographic subjects survive',()=>{
 for(const name of ['studio','delivery','loop','lighthouse','rocks','ship'])roundTrip(checkpoint(name))
 const game=new TownSession(roundTrip(checkpoint('lighthouse')))
 assert.ok(drive(game,['tap','porter']))
 assert.ok(drive(game,['accept']))
 assert.equal(game.state.room,'works')
 assert.equal(game.state.visitedStops.has('sea'),true)
})

test('a resumed reception keeps cut grass and permits another swing',()=>{
 const play=new TownSession(checkpoint('after'))
 assert.ok(play.swing())
 play.tick(.4)
 const resumed=new TownSession(roundTrip(play.state))
 assert.ok(resumed.state.mown.island.has(66))
 assert.ok(resumed.swing())
 resumed.tick(.4)
 assert.deepEqual(resumed.state.mown,play.state.mown)
})

test('a nested craft, a loaded vessel and separate slides retain their identities',()=>{
 const s=start(),game=new TownSession(s)
 assert.ok(s.world.apply([['HONEY',pack],['BUTTER',pack],['CRACKER',pack],['CUP',pack],
  ['SLIDE',pack,null,'ship'],['SLIDE',pack,null,'rocks'],['PEAR',pack]]))
 assert.ok(s.world.apply([['TEA',inside(s.world.held('CUP'))]]))
 for(const input of [['pair','HONEY','BUTTER'],['pair','HONEY BUTTER','CRACKER']])
  assert.ok(drive(game,bindInventory(s,input)))
 const t=roundTrip(s)
 const snack=t.world.held('HONEY BUTTER CRACKER')
 assert.ok(Object.isFrozen(snack.parts[0].parts))
 assert.equal(t.world.child(t.world.held('CUP')).word,'TEA')
 assert.equal(t.world.held('SLIDE'),undefined)
 assert.ok(t.world.apply([[snack,null]]))
 assert.ok(s.world.held(snack.id))
})

test('corrupt, oversized and truncated codes fail without changing the current run',()=>{
 const s=start(),code=encodePassword(s)
 assert.deepEqual(decodePassword(' '+code.slice(0,7)+'\n'+code.slice(7)),s)
 for(const bad of [null,'','W2.'+code.slice(3),'W1.'+'a'.repeat(65536),code.slice(0,-1),code+'A']){
  assert.throws(()=>decodePassword(bad))
 }
 for(let i=0;i<code.length;i++){
  const bad=code.slice(0,i)+(code[i]==='A'?'B':'A')+code.slice(i+1)
  assert.throws(()=>decodePassword(bad))
 }
 assert.equal(encodePassword(s),code)
 // Even a valid checksum cannot put the player outside the walkable grid.
 const impossible=start()
 impossible.pos=0
 assert.throws(()=>decodePassword(encodePassword(impossible)))
})

test('invalid ownership cannot be installed and leaves the prior indexes intact',()=>{
 const s=start(),snapshot=s.world.snapshot()
 const [first,second]=snapshot.items
 assert.throws(()=>s.world.restore({...snapshot,items:[first,{...second,at:first.at}]}))
 assert.equal(s.world.at(first.at),first)
 assert.deepEqual(s.world.snapshot(),snapshot)
})
