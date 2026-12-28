import test from 'node:test'
import assert from 'node:assert/strict'
import {gapNotes} from './venice-gaps.js'
import {voyage} from './voyage.js'

test('a headless example identifies the approach without supplying a verdict or a capture',()=>{
 const script=voyage('visits').moves.find(move=>move.action==='tap captain').expected.find(e=>e.script).script
 const notes=gapNotes([script])
 assert.equal(notes.size,1)
 assert.match(notes.get(script),/Tapping captain.*simulation/)
 assert.deepEqual(gapNotes([]),new Map())
})

test('report shared source beats separately from sampled dialogue and unrelated text',()=>{
 const notes=gapNotes(['breakdown.1','arrival.1','missing-scene'])
 assert.match(notes.get('breakdown.1'),/also appears in arrival/)
 assert.equal(notes.has('arrival.1'),false)
 assert.equal(notes.has('missing-scene'),false)
})
