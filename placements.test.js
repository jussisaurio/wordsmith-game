import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {placements,fixtures,gaps} from './tools/placements.js'
import {Venice} from './venice-engine.js'

const notes=JSON.parse(readFileSync(new URL('./tools/placement-notes.json',import.meta.url)))
test('starting pickups and fixed interactions have current placement reviews',()=>{
 const rows=[...placements(),...fixtures()]
 assert.deepEqual(gaps(rows,notes),[])
 assert.deepEqual(rows.find(r=>r.venice&&r.id==='dock').accepted,['BOTTLE'])
})

test('the baths starter and the lower landing are reviewed in their usable rooms',()=>{
 const rows=fixtures().filter(r=>r.venice)
 const flag=rows.find(r=>r.id==='flag')
 const rope=rows.find(r=>r.id==='rope')
 assert.equal(flag.room,'baths')
 assert.equal(rope.room,'hall')
 assert.equal(rope.s.actor('attendant'),'porter')
 assert.ok(rope.s.v.clearBell)
})

test('the placement review reaches the hall with the swimming prize',()=>{
 const row=fixtures().find(r=>r.venice&&r.id==='rope')
 assert.ok(row.s.flags.prize)
 assert.ok(row.s.world.held('GIANT'))
})

test('moving an item, padding its name or changing a fixed interaction reopens review',()=>{
 const s=new Venice()
 s.world.apply([[s.tile(70,'glassworks'),null],['DIVING BOARD','tile:baths:48']])
 const changed=fixtures().map(r=>r.id==='dock'?{...r,key:r.key+'/PAIL'}:r)
 const issues=gaps([...placements([s]),...changed],notes)
 assert.ok(issues.some(i=>i.includes('venice/baths/3/3/DIVING BOARD/DIVING/BOARD')))
 assert.ok(issues.some(i=>i.includes('@dock')&&i.endsWith('PAIL')))
 assert.ok(issues.includes('Stale placement: venice/glassworks/10/4/BOTTLE'))
})
