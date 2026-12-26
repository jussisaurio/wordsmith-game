import test from 'node:test'
import assert from 'node:assert/strict'
import {start,travel,interact,advance,pickupId,worldOutcomes} from './town-engine.js'
import {createCatalog} from './town-catalog.js'
import {sites,at} from './town-map.js'
import {pack,square,inside} from './town-world.js'

const {oven,output}=sites.bakery
function setup(words){
 const s=start(createCatalog({EMBERS:{tags:['ignition','fuel']}}),{})
 travel(s,'bakery',at(11,3))
 assert.ok(s.world.apply(words.map(word=>[word,pack])))
 return s
}
const install=(s,w)=>assert.notEqual(interact(s,oven,'use',w),false)

for(const w of ['EMBERS','WOOD FIRE']){
 test(w+' supplies two roles, occupies one slot and detaches intact',()=>{
  const s=setup([w,'WOOD','FIRE','PAN'])
  const id=s.world.held(w).id
  install(s,w)
  assert.ok(s.heat)
  assert.equal(s.heatingParts.length,1)
  assert.equal(pickupId(s,oven),id)
  for(const other of ['WOOD','FIRE']){
   assert.deepEqual(worldOutcomes(s,oven,other),[])
   assert.equal(interact(s,oven,'use',other),false)
   assert.ok(s.world.held(other))
  }
  assert.ok(s.world.apply([['BATTER',inside(s.world.held('PAN'))]]))
  install(s,'PAN')
  advance(s,4)
  assert.equal(s.world.at(square('bakery',output)).word,'CAKE')
  assert.equal(interact(s,oven,'take'),'PAN')
  assert.equal(interact(s,oven,'take'),w)
  assert.equal(s.world.held(w).id,id)
  assert.ok(!s.heat&&!s.fuel&&!s.ignition)
  assert.equal(s.heatingParts.length,0)
 })
}
for(const first of ['WOOD','FIRE']){
 test('dual-purpose heating cannot cover an occupied role held by '+first,()=>{
  const s=setup([first,'EMBERS'])
  install(s,first)
  assert.equal(interact(s,oven,'use','EMBERS'),false)
  assert.ok(s.world.held('EMBERS'))
  assert.ok(!s.heat)
  assert.equal(interact(s,oven,'take'),first)
 })
}
for(const light of ['FIRE PAN','FIRE BOWL']){
 test(light+' provides a recoverable ignition source',()=>{
  const s=setup([light,'WOOD'])
  install(s,light)
  assert.ok(!s.heat)
  install(s,'WOOD')
  assert.ok(s.heat)
  assert.equal(s.heatingParts.length,2)
  assert.equal(interact(s,oven,'take'),light)
  assert.equal(s.fuel,'WOOD')
  assert.ok(!s.heat)
 })
}
