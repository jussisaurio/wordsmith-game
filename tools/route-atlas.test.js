import test from 'node:test'
import assert from 'node:assert/strict'
import {traceRoute,transfers} from './route-atlas.js'
import {plan} from './recovery.js'

test('atlas follows individual copies and forgets consumed identities',()=>{
 const last=new Map()
 const at=(...places)=>new Map(places.map((at,id)=>[id,{word:'STONE',at}]))
 transfers(at(),at('pack','pack'),last,0)
 transfers(at('pack','pack'),at('pack','floor'),last,1)
 const {connections}=transfers(at('pack','floor'),at(),last,2)
 assert.deepEqual(connections,[{from:0,word:'STONE'},{from:1,word:'STONE'}])
 assert.equal(last.size,0)
})

for(const name of ['village0','ship','voyage']){
 test(name+' atlas omission witnesses survive a checkpoint reload',()=>{
  const {steps}=traceRoute(name),{open}=plan(name)
  assert.ok(steps.some(s=>s.omit.reason))
  for(const [i,s] of steps.entries()){
   assert.ok(s.scene&&s.destination)
   for(const {from,word} of s.connections){
    assert.ok(from<i&&steps[from].edits.some(e=>e.word===word))
   }
   if(!s.code||!s.omit.finish)continue
   const g=open(s.code)
   for(const later of steps.slice(i+1)){
    if(g.won())break
    assert.equal(g.s.room,later.room)
    assert.ok(g.act(later.action))
   }
   assert.ok(g.won())
  }
 })
}
