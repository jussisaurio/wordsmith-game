import test from 'node:test'
import assert from 'node:assert/strict'
import {start,interact,travel,matePose,advance,worldOutcomes} from './town-engine.js'
import {createCatalog,desserts,has} from './town-catalog.js'
import {sites,at} from './town-map.js'
import {commute} from './town-rules.js'
import {pack,square} from './town-world.js'

function setup(...words){
 const s=start(createCatalog({PRETZEL:{tags:['food'],size:1}}),{})
 travel(s,'inn',at(10,3))
 assert.ok(s.world.apply(words.map(word=>[word,pack])))
 return s
}
const {bed}=sites.inn
for(const word of ['CRACKER','BUTTER','PRETZEL',...desserts.filter(w=>!has(w,'fragrant'))]){
 test(word+' is sniffed once and remains retrievable without waking the first mate',()=>{
  const s=setup(word,'ROCK'),id=s.world.held(word).id
  assert.ok(worldOutcomes(s,bed,id).length)
  assert.equal(matePose(s).phase,'sleep')
  assert.notEqual(interact(s,bed,'use',id),false)
  const {source,phase}=matePose(s)
  assert.equal(phase,'sniff')
  assert.notEqual(source,bed)
  assert.equal(s.world.at(square('inn',source)).id,id)
  assert.ok(!s.journey)
  advance(s,commute.sniff/2)
  assert.equal(matePose(s).u,.5)
  advance(s,commute.sniff/2)
  assert.equal(matePose(s).phase,'sleep')
  assert.notEqual(interact(s,at(8,3),'place','ROCK'),false)
  assert.equal(matePose(s).phase,'sleep')
  assert.equal(interact(s,source,'take'),word)
  assert.ok(s.world.held(id))
  interact(s,bed,'use',id)
  assert.equal(matePose(s).phase,'sniff')
  advance(s,10)
  assert.ok(!s.awake&&!s.crewReady)
 })
}
test('a waking scent interrupts a passing sniff and cannot be displaced by snacks',()=>{
 const s=setup('CRACKER','HONEY','BUTTER')
 interact(s,bed,'use','CRACKER')
 advance(s,.5)
 const initial=matePose(s)
 interact(s,bed,'use','HONEY')
 const honey=matePose(s)
 assert.equal(initial.phase,'sniff')
 assert.equal(honey.phase,initial.phase)
 assert.notEqual(initial.source,honey.source)
 interact(s,bed,'use','BUTTER')
 assert.deepEqual(matePose(s),honey)
 advance(s,commute.sniff)
 assert.equal(matePose(s).phase,'rise')
 advance(s,20)
 assert.ok(s.crewReady)
})
test('new contents in a nearby vessel count as food, distant and inedible objects do not',()=>{
 const s=setup('CUP','PRETZEL','FIRECRACKER','CRACKER')
 interact(s,at(7,3),'place','CRACKER')
 assert.equal(matePose(s).phase,'sleep')
 assert.equal(interact(s,bed,'use','FIRECRACKER'),false)
 const source=at(8,2)
 interact(s,source,'place','CUP')
 assert.equal(matePose(s).phase,'sleep')
 interact(s,source,'use','PRETZEL')
 assert.equal(matePose(s).phase,'sniff')
 assert.equal(matePose(s).source,source)
})
