import test from 'node:test'
import assert from 'node:assert/strict'
import {storyboard,auditBoard} from '../design/storyboard.js'
import {venice} from '../design/venice.js'

const play=(path,s=venice.initial)=>path.split(' ').reduce((state,id)=>venice.step(state,id),s)
const blocked=(state,...ids)=>{
 for(const id of ids){
  assert.ok(venice.byId.has(id))
  assert.throws(()=>venice.step(state,id),/Unavailable beat/)
 }
}
test('Venice can always finish without undo, including after detours',()=>{
 const report=auditBoard(venice)
 assert.ok(report.edges>report.states)
 assert.ok(venice.ended(play(report.shortest)))
})
test('audit catches a stranded branch even when an ending exists and the branch has a cycle',()=>{
 const card=(id,from,to)=>({id,needs:{place:from},changes:{place:to}})
 const b=storyboard({place:'dock'},[card('exit','dock','sea'),card('dive','dock','below'),card('turn','below','pool'),card('back','pool','below')],()=>{},s=>s.place==='sea')
 assert.throws(()=>auditBoard(b),/No route out after dive/)
})
const prize='B7 B1 B9 B4 B6'
test('the sisters retry, QUICK falls just short, and the winner awards one trophy',()=>{
 const lost=play('A1 B3 B0 B3 B1')
 assert.equal(lost.race,'ida')
 blocked(lost,'B4','B6')
 const ready=play('B2',lost)
 assert.equal(ready.giant,'unawarded')
 blocked(ready,'B3','B4','B6','B9')
 const close=play('B8',ready)
 assert.equal(close.race,'ida')
 assert.equal(close.giant,'unawarded')
 blocked(close,'B4','B6')
 const fast=play('B7 B9',close)
 assert.deepEqual(fast,play('A1 B7 B1 B9'))
 blocked(fast,'B3','B6','B8')
 const won=play('B4',fast)
 assert.equal(won.giant,'trophy')
 blocked(won,'B0','B3','B4')
 assert.deepEqual(play('B6',won),play('A1 '+prize))
})
test('a single GIANT cannot occupy both the porter and the post bottle',()=>{
 const s=play('A1 A3 '+prize+' E1 E2')
 blocked(s,'B4','B6','C2')
 const away=play('E3',s)
 blocked(away,'B5','C6','A2','E4')
 assert.equal(play('E3R E4 C2 E2',away).bell,'raised')
})
const team='A1 A3 '+prize+' C2 C0 C5 D2 D4 C5R D3 E1 E2'
test('the captain counts before loading and no one can go scouting while sealed',()=>{
 const open=play(team+' F0 F1 F2')
 blocked(open,'E3','F0','F1R','B5','A2')
 assert.equal(play('F2R F1R F0R E3',open).party,'light')
 const sealed=play('F3',open)
 blocked(sealed,'E3','F0R','B5','F4','F7')
 const delivered=play('F6',sealed)
 blocked(delivered,'F4','F2R')
 assert.ok(venice.ended(play('F7 F4',delivered)))
})
test('royal sitting, either witness, mixed returns and rigging order',()=>{
 for(const route of [
  'A1 A2 B5 A3 C7 C0 C4 D2 D4 C5R D3 '+prize+' E1 E2',
  'A1 A3 '+prize+' C2 B5 C3 E1 E2 C6 D1 C4R D5 C4 D2 D4 C6R',
  team
 ])assert.ok(venice.ended(play(route+' F0 F1 F2 F3 F6 F7 F4')))
})

test('the ship clears the neck in both directions and only the closed package fits the reef',async()=>{
 const {steamer,vessel,sizes,postalGauge}=await import('../venice-rules.js')
 const loading=play(team+' F0 F1 F2')
 const crossing=play('F3',loading)
 const delivery=play('F6',crossing)
 const outside=play('F7',delivery)
 for(const state of [loading,crossing,delivery,outside]){
  const jar=state.giant==='bottle'?sizes.GIANT:1
  const factor=state.miniature==='ship'?sizes.MINIATURE:1
  const ship=factor*(state.ship==='inside'?jar/sizes.GIANT:1)
  assert.ok(steamer.width*ship<=vessel.opening*jar)
  assert.ok(steamer.height*ship<=vessel.width*jar)
  assert.ok(steamer.length*ship<=vessel.length*jar)
  assert.equal(vessel.width*jar<=postalGauge,['sealed','delivered'].includes(state.bottle))
 }
 assert.ok(steamer.width*sizes.MINIATURE>vessel.opening)
})
test('the first bottle visit does not assume the miniature steamer exists',()=>{
 const s=play('A1 '+prize+' E1')
 const card=venice.byId.get('E2')
 assert.ok(venice.ready(s,card))
 assert.doesNotMatch([card.because,card.but,card.action,card.result].join(' '),/paddle|miniature|steamer/i)
})

test('both salvage routes open the shaft and DIVING works before the race',()=>{
 const jam=play('A1 A3')
 blocked(jam,'C2','C7')
 assert.equal(play(prize+' C2',jam).giant,'pack')
 const early=play('B5 C7 C4 D2 D4 C4R E1 E6',jam)
 assert.equal(early.race,'unrun')
 blocked(early,'F0','E2')
 assert.equal(play(prize+' E2',early).giant,'bottle')
})
test('Vera’s introduction, the dance, and birthday trips work in either order',()=>{
 const base='A1 V1 A6 '+prize+' C2 E1 E2'
 for(const plan of ['E7 E5','E8','E5 E7']){
  const state=play(base+' '+plan+' A2 C6 D2 D4 C6R D3 T1 T2')
  assert.equal(state.pie,'delivered')
  assert.equal(state.lina,'light')
  assert.equal(state.bill,'awake')
  assert.equal(state.bear,'quay')
  assert.ok(venice.ended(play('F0 F1 F2 F3 F6 F7 F4',state)))
 }
 const small=play(base+' C6 D2 D4 C6R E4 E6')
 assert.equal(small.miniature,'pack')
 assert.equal(small.pie,'delivered')
})

test('no path in the Venice storyboard can bring the bear back while both kings are still gold',()=>{
 for(const card of venice.byId.values()){
  if(card.changes.bear==='quay'&&card.needs.party!=='aboard')assert.ok(card.needs.bill==='awake'||card.needs.walrus==='awake',card.id)
 }
})
