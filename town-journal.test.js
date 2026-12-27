import {test} from 'node:test'
import assert from 'node:assert/strict'
import {discoveryRecap} from './town-lines.js'
import {journal} from './town-journal.js'
import {results} from './town-results.js'
import {townSupply} from './tools/word-fuzz.js'
import {replay} from './tools/town-fuzz.js'

test('the journal includes all reachable words, counting new creations rather than pickups',()=>{
 const supply=townSupply()
 assert.ok(!supply.capped)
 assert.deepEqual(results,supply.words,
  'Refresh the journal with npm run audit:combinations')
 const r=replay([['tap','WHEELBARROW']])
 const j=journal(null)
 j.record(r.g.state.made)
 assert.deepEqual(j.read(),{total:results.length,remaining:results.length,words:[]})
 r.step(['split','WHEELBARROW'])
 j.record(r.g.state.made)
 assert.deepEqual(j.read().words,['BARROW','WHEEL'])
 r.step(['split','BARROW'])
 j.record(r.g.state.made)
 assert.deepEqual(j.read().words,['ROW','BAR','BARROW','WHEEL'])
 r.step(['pair','BAR','ROW'])
 for(let i=0;i<2;i++){
  r.step(['pair','BARROW','WHEEL'])
  r.step(['split','WHEELBARROW'])
  j.record(r.g.state.made)
 }
 assert.deepEqual(j.read().words,['WHEELBARROW','ROW','BAR','BARROW','WHEEL'])
 assert.equal(j.read().remaining,results.length-5)
})

test('discoveries survive replays without restoring gameplay or counting retired words',()=>{
 let data='["OBSOLETE","HONEY BUTTER CRACKER","HONEY BUTTER CRACKER"]'
 const store={getItem:()=>data,setItem:(key,value)=>{data=value}}
 const a=journal(store),b=journal(store)
 a.record(['WOOD FIRE'])
 b.record(['TEA FLOWER'])
 assert.deepEqual(journal(store).read().words,['TEA FLOWER','WOOD FIRE','HONEY BUTTER CRACKER'])
 assert.deepEqual(JSON.parse(data),['HONEY BUTTER CRACKER','WOOD FIRE','TEA FLOWER'])
 data='corrupt'
 assert.deepEqual(journal(store).read().words,[])
})
test('unavailable browser storage leaves the journal usable',()=>{
 const j=journal({getItem(){throw Error()},setItem(){throw Error()}})
 j.record(results)
 assert.equal(j.read().remaining,0)
})

test('the wedding counts discoveries without inviting the Swordsmith to craft',()=>{
 const j=journal({getItem:()=>JSON.stringify([results[0]])})
 j.record(results.slice(0,3))
 assert.equal(discoveryRecap(j.read()),`You found 3 of ${results.length} village words.`)
 j.record(results)
 assert.equal(discoveryRecap(j.read()),`You found all ${results.length} village words!`)
})
