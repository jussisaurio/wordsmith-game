import test from 'node:test'
import assert from 'node:assert/strict'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {sites} from './town-map.js'
import {square,towing} from './town-world.js'
import {checkTown} from './tools/town-fuzz.js'

test('absent and unknown checkpoint names leave the ordinary game alone',()=>{
 for(const key of [null,undefined,'','toString','__proto__','unlisted'])assert.equal(checkpoint(key),null)
})

test('intermediate checkpoints preserve real progress and inventory',()=>{
 const mill=checkpoint('flour'),bakery=checkpoint('bakery'),quay=checkpoint('quay')
 for(const s of [mill,bakery,quay])checkTown(s)
 assert.equal(mill.room,'mill')
 assert.ok(mill.milled)
 assert.ok(!mill.world.carried('FLOUR'))
 assert.equal(bakery.room,'bakery')
 for(const word of ['FLOUR','BUTTER'])assert.ok(bakery.world.carried(word))
 assert.equal(quay.room,'quay')
 assert.equal(quay.world.child(quay.world.at(towing)).word,'CAKE')
})

test('a normal table tap from delivery reaches the exact wedding and aftermath states',()=>{
 const s=checkpoint('delivery')
 checkTown(s)
 assert.equal(s.room,'island')
 assert.ok(!s.ending)
 const session=new TownSession(s)
 session.target(sites.island.table)
 for(let i=0;i<160&&session.path;i++)session.tick(.1)
 assert.equal(s.ending,'CAKE')
 for(const preview of ['wedding','after']){
  const stage=checkpoint(preview)
  checkTown(stage)
  assert.equal(stage.ending,'CAKE')
  assert.equal(stage.world.at(square('island',sites.island.table)).word,'CAKE')
  assert.notEqual(stage.world,s.world)
  assert.deepEqual(stage.world.all(),s.world.all())
  assert.deepEqual(stage.made,s.made)
  assert.equal(stage.pos,s.pos)
 }
})
