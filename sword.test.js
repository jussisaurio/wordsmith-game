import {test} from 'node:test'
import assert from 'node:assert/strict'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {pair,pairChoices,separate,travel} from './town-engine.js'
import {pack} from './town-world.js'

test('the reception disables wordcraft in both the session and the world',()=>{
 for(const key of ['delivery','after','station']){
  const s=checkpoint(key),play=new TownSession(s),sword=key==='after'
  assert.ok(s.world.apply([['TEACUP',pack]]))
  const cup=play.inventory.find(it=>it.word==='TEACUP')
  assert.equal(!!cup?.parts,!sword)
  assert.equal(play.canSwing,sword)
  if(key!=='station'){
   assert.equal(pairChoices(s,'WATER','BED').includes('Join'),!sword)
   assert.equal(!!pair(s,'WATER','BED','Join'),!sword)
  }
  assert.equal(!!separate(s,'TEACUP'),!sword)
 }
})

test('the Swordsmith has no pack and cannot collect new items',()=>{
 const s=checkpoint('after'),play=new TownSession(s)
 assert.deepEqual(s.bag,[])
 assert.deepEqual(play.inventory,[])
 for(let n=0;n<150;n++)assert.equal(play.sourceId(n),undefined)
})

test('a swing follows facing, cannot stack and ends on the change of viewpoint',()=>{
 const s=checkpoint('after'),events=[],play=new TownSession(s,e=>events.push(e))
 play.move('E')
 assert.ok(play.swing())
 play.move(null)
 play.tick(.16)
 assert.equal(play.swingPose.face,'right')
 assert.equal(play.swing(),false)
 assert.equal(events.filter(e=>e.effect==='swing').length,1)
 play.tick(.21)
 assert.equal(play.swingPose,undefined)
 assert.ok(play.swing())
 travel(s,'station',s.pos)
 assert.equal(play.swingPose,undefined)
 assert.equal(play.swing(),false)
 assert.ok(s.world.apply([['WATER',pack],['BED',pack]]))
 assert.ok(pair(s,'WATER','BED','Join'))
})

test('the blade sweeps across the grass once and leaves the other side of the path intact',()=>{
 const s=checkpoint('after'),cuts=[]
 const play=new TownSession(s,e=>{if(e.type==='clippings')cuts.push(...e.tiles)})
 const before=s.world.all()
 play.swing()
 play.tick(.1)
 assert.deepEqual(cuts,[])
 play.tick(.04)
 assert.deepEqual(cuts,[66])
 play.tick(.04)
 assert.deepEqual(cuts,[66,65])
 play.tick(.19)
 assert.deepEqual(cuts,[66,65,64])
 assert.ok(!s.mown.island.has(95))
 assert.deepEqual(s.world.all(),before)
 play.swing()
 play.tick(.4)
 assert.equal(cuts.length,3)
 play.move('S')
 play.move(null)
 play.swing()
 play.tick(.4)
 assert.ok(s.mown.island.has(95))
})
