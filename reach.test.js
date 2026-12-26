import test from 'node:test'
import assert from 'node:assert/strict'
import {rooms,examples,explore} from './reach.js'
import {splits,join} from './engine.js'

test('all room proofs replay with exact inventory and actual dictionary operations',()=>{
 for(const [room,inputs] of Object.entries(rooms)){
  const r=explore(inputs)
  assert.ok(!r.capped&&!r.frontier)
  for(const goals of [examples[room],...r.crafted.map(w=>[w])]){
   const bag=inputs.slice()
   for(const {from,to,tiles} of r.proof(goals)){
    if(from.length===2)assert.equal(join(...from),to[0])
    else assert.ok(splits(from[0]).some(pair=>pair.join('|')===to.join('|')))
    for(const word of from){
     assert.ok(bag.includes(word))
     bag.splice(bag.indexOf(word),1)
    }
    bag.push(...to)
    assert.deepEqual(bag.sort(),tiles)
   }
   for(const word of goals)assert.ok(bag.includes(word))
  }
 }
})
test('a swap needs four moves and competing goals must not share tiles',()=>{
 const r=explore(['handlebar','doorbell','scarecrow'])
 assert.equal(r.proof(['barbell','doorhandle']).length,4)
 assert.ok(r.proof('crowbar'))
 assert.equal(r.proof(['barbell','crowbar']),null)
 assert.equal(r.proof(['barbell','barbell']),null)
 assert.ok(!r.crafted.includes('ELL')&&r.fragments.includes('ELL'))
 assert.deepEqual(explore(['can','can']).proof(['can','can']),[])
 assert.equal(explore(['can','can']).proof('cancan').length,1)
})
test('bounded searches disclose incomplete traversal',()=>{
 assert.ok(explore(rooms.Kitchen,{limit:2}).capped)
 assert.ok(explore(rooms.Kitchen,{depth:1}).frontier)
 assert.throws(()=>explore(['???']))
})
