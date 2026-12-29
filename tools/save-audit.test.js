import test from 'node:test'
import assert from 'node:assert/strict'
import {checkpoints,verify} from './save-audit.js'

test('save audit catches changed world facts even if the remaining moves still work',()=>{
 const route=checkpoints('village0')
 const last=route.positions.at(-1)
 route.positions=[last]
 assert.ok(verify(route)>0)
 last.expected.items[0].word='UNRELATED'
 assert.throws(()=>verify(route),/Changed items after reload/)
})

test('save audit replays the original inputs after the restored checkpoint',()=>{
 const route=checkpoints('voyage')
 const last=route.positions.at(-1)
 route.positions=[last]
 assert.ok(verify(route)>0)
 route.actions[last.index]=['use','MISSING','skipper']
 assert.throws(()=>verify(route),/Failed at .* MISSING/)
})
