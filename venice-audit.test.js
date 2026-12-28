import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Venice} from './venice-engine.js'
import {rooms,edges} from './venice-map.js'
import {encodeVenice} from './venice-password.js'
import {checkVenice,repeat} from './tools/venice-fuzz.js'
import {veniceRoles} from './tools/venice-roles.js'
import {crossings} from './tools/venice-play.js'

test('role audit covers every room, counts actions separately from speech and verifies completion',()=>{
 const {total,streets,cast}=veniceRoles()
 assert.equal(total,[...crossings()].length)
 assert.deepEqual(streets.map(r=>r.room).sort(),Object.keys(rooms).sort())
 assert.ok(cast.some(r=>r.direct>0))
 assert.ok(cast.some(r=>r.direct===0&&r.spoken>0))
 for(const row of cast){
  assert.ok(row.direct<=total&&row.spoken<=total)
  if(row.kind==='action')assert.equal(row.direct,total)
 }
})

test('detour replay checks movement, crafting, undo and reports the exact failing prefix',()=>{
 const s=new Venice(),code=encodeVenice(s)
 const actions=[['tap',edges.S],['tap',rooms.palace.sites.heels],['split','HIGH HEELS'],['undo']]
 assert.equal(repeat({code,actions}),undefined)
 const broken=repeat({code,actions:[...actions,['split','ABSENT'],['tap',edges.N]]})
 assert.equal(broken.actions.length,5)
 assert.match(broken.message,/Missing ABSENT/)
 assert.deepEqual(repeat(broken),broken)
 s.pos=rooms.quay.sites.captain
 assert.throws(()=>checkVenice(s),/Occupied position/)
})
