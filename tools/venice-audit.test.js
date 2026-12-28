import test from 'node:test'
import assert from 'node:assert/strict'
import {auditVeniceWords} from './venice-audit.js'
import {lex} from '../venice-words.js'
import {clearsArch,manifest} from '../venice-physics.js'

test('Venice recipes and stacked modifiers preserve their seams',()=>{
 const {words,failures}=auditVeniceWords()
 assert.deepEqual(failures,[])
 for(const word of ['SUPERGLUE','SUPER QUICK ALBA','SUPER LOW BRIDGE','SUPER HIGH HEELS','HIGH HEELS','PIE DISH','GIANT PLASTIC TROPHY','PLASTIC GOLDFISH HEELS','GIANT FISH DISH','SUITCASE','MINIATURE LIFEBOAT','AIR TANK','DIVING SUIT','DIVING BELL','HIGH GOLD MINIATURE TANK']){
  assert.ok(words.has(word),word)
 }
 for(const [left,right] of [['SUPER HIGH','LOW BRIDGE'],['QUICK','SUPER QUICK ALBA'],['LOW','HIGH BRIDGE'],['GIANT','GOLD MINIATURE TANK'],['GOLD','LOW GOLD BOARD']]){
  assert.ok(!lex.join(left,right))
 }
})

test('the vocabulary audit catches a lost seam on a newly formed item',()=>{
 const report=auditVeniceWords({...lex,split:w=>w==='AIR TANK'?null:lex.split(w)})
 assert.ok(report.failures.some(f=>f.word==='AIR TANK'&&f.left==='AIR'&&f.right==='TANK'))
})

test('the audit retries a newly modified occupant against every host',()=>{
 const report=auditVeniceWords({...lex,join:(a,b)=>a==='PLASTIC FISH'&&b==='HEELS'?'FISH HEELS':lex.join(a,b)})
 assert.ok(report.failures.some(f=>f.left==='PLASTIC FISH'&&f.right==='HEELS'))
})

test('the bridge needs clearance above the roof even after both heights change',()=>{
 assert.ok(!clearsArch('LOW BRIDGE','DECKHOUSE'))
 assert.ok(!clearsArch('LOW BRIDGE','LOW DECKHOUSE'))
 assert.ok(!clearsArch('BRIDGE','DECKHOUSE'))
 assert.ok(clearsArch('BRIDGE','LOW DECKHOUSE'))
 assert.ok(clearsArch('HIGH BRIDGE','DECKHOUSE'))
 assert.ok(!clearsArch('HIGH BRIDGE','HIGH DECKHOUSE'))
})

test('shipping depends on which object is resized, loaded or gilded',()=>{
 const boat='MINIATURE STEAMER',jar='GIANT BOTTLE'
 assert.ok(!manifest(boat,'BOTTLE',false).canLoad)
 assert.ok(!manifest('STEAMER',jar,false).canLoad)
 assert.ok(manifest(boat,jar,false).canLoad)
 assert.ok(!manifest(boat,jar,true).canLoad)
 assert.ok(!manifest(boat,jar,true).canPost)
 assert.ok(manifest(boat,'BOTTLE',true).canPost)
 for(const cast of ['GOLD MINIATURE STEAMER','MINIATURE GOLD STEAMER']){
  assert.ok(!manifest(cast,jar,false).canLoad)
  assert.ok(!manifest(cast,'BOTTLE',true).canPost)
 }
})
