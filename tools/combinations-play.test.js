import {test} from 'node:test'
import assert from 'node:assert/strict'
import {townSupply} from './word-fuzz.js'
import {routeFor} from './town-paths.js'
import {replay} from './town-fuzz.js'
import {splitParts} from '../town-engine.js'
import {kitchen} from '../town-rules.js'
import {props} from '../town-catalog.js'

// Two normal player routes, before and after the irreversible bake.
// Neither edits a save or spawns an item. Rebuild transitive ingredients
// from the split stock so that even original source words must be rejoined.
const route=routeFor(0)
const pantry=[
 ...route.slice(0,route.findIndex(([op,a])=>op==='tap'&&a==='hive')+1),
 ['tap','FLOWER'],['split','HONEYCOMB'],['split','WHEELBARROW'],['split','BARROW'],
 ['go','E'],['go','E'],['tap','WOOD'],['tap','FIRECRACKER'],['split','FIRECRACKER']
]
const baked=[
 ...route.slice(0,route.findIndex(a=>a[2]==='output')),
 ['go','W'],['go','W'],['tap','HONEYCOMB'],['split','HONEYCOMB'],['go','E'],['go','E']
]
function craft(word){
 const parts=splitParts(word)
 return parts?[...parts.flatMap(craft),['pair',...parts,'Join']]:[]
}
test('every town join can be made and reversed through the shipped session',()=>{
 const {pairs,capped}=townSupply()
 assert.ok(!capped)
 const verified=new Set()
 for(const {left,right,result} of pairs.values()){
  if(!result)continue
  const inputs=[left,right]
  const fixed=inputs.find(w=>!props(w).portable)
  const movable=inputs.filter(w=>w!==fixed)
  const steps=[...fixed?baked:pantry,...movable.flatMap(craft),
    fixed?['use',movable[0],'output','Join']:['pair',left,right,'Join']]
  const r=replay(steps)
  assert.ifError(r.issue)
  assert.equal(r.trace.length,steps.length,result+' requires an unavailable input')
  const s=r.g.state
  assert.ok(s.world.held(result),result+' from '+inputs)
  assert.ok(r.step(['split',result]))
  for(const w of movable)assert.ok(s.world.held(w),result+' lost '+w)
  if(fixed)assert.ok(Object.values(s.objects[kitchen.room]).includes(fixed),result+' lost '+fixed)
  verified.add(result)
 }
 assert.ok(verified.size>0)
})
