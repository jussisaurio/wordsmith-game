import test from 'node:test'
import assert from 'node:assert/strict'
import {start,travel,interact,worldOutcomes,beeTarget,pickupWord} from './town-engine.js'
import {pack,square,inside} from './town-world.js'
import {at,sites,links} from './town-map.js'
import {fixtures} from './town-rules.js'
import {hit,anchor} from './town-view.js'
import {auditOutcomes} from './tools/outcome-audit.js'

test('all offered actions on the starting fixtures and inventory pairs can commit',()=>{
 const report=auditOutcomes()
 assert.deepEqual(report.failures,[])
 assert.ok(report.fixtures>0&&report.inventory>0&&report.pickups>0&&report.ambiguous>0)
})

test('incompatible targets never advertise a result or consume an attempt',()=>{
 const s=start()
 assert.ok(s.world.apply([['ROCK',pack]]))
 for(const [room,n] of [['mill',sites.mill.axle],['inn',sites.inn.bed],['bakery',sites.bakery.oven]]){
  travel(s,room,at(7,5))
  assert.deepEqual(worldOutcomes(s,n,'ROCK'),[])
  assert.equal(interact(s,n,'use','ROCK'),false)
  assert.ok(s.world.held('ROCK'))
 }
})

test('lures address a specific guarded fixture, even with repeated roles in one room',()=>{
 const hive=sites.orchard.hive,far=at(12,6)
 const s=start(undefined,{
  orchard:{[hive]:'HONEYCOMB',[far]:'HONEYCOMB',[far-1]:'FLOWER'},
  square:{[hive]:'HONEYCOMB',[hive+1]:'BUTTERCUP'}
 },{
  sites:{...sites,orchard:{...sites.orchard,other:far},square:{...sites.square,hive}},
  rules:{orchard:{other:fixtures.hive}}
 })
 travel(s,'orchard',hive+1)
 assert.equal(beeTarget(s,hive),undefined)
 assert.equal(pickupWord(s,hive),undefined)
 assert.equal(interact(s,hive,'take'),false)
 assert.equal(pickupWord(s,far),'HONEYCOMB')
 travel(s,'square',hive+1)
 assert.equal(interact(s,hive,'take'),'HONEYCOMB')
 travel(s,'orchard',hive+1)
 assert.equal(interact(s,hive,'take'),false)
})

test('a second receiving fixture cannot trigger the island handoff remotely',()=>{
 const table=sites.island.table
 const s=start(undefined,{},{sites:{...sites,square:{...sites.square,table}}})
 travel(s,'square',table+1)
 assert.ok(s.world.apply([['WHEELBARROW',pack],['CAKE',square(s.room,table+2)]]))
 interact(s,table+2,'use','WHEELBARROW')
 assert.ok(s.towed)
 assert.equal(interact(s,table),false)
 assert.equal(s.ending,null)
})

test('ordinary freight can be left before boarding and taken back after return',()=>{
 const s=start()
 travel(s,'quay',at(11,5))
 assert.ok(s.world.apply([['CUP',pack],['TEA',pack],['PAN',pack]]))
 const cup=s.world.held('CUP'),tea=s.world.held('TEA')
 assert.ok(s.world.apply([[tea,'inside:'+cup.id]]))
 interact(s,sites.quay.boat,'use',cup.id)
 assert.equal(interact(s,sites.quay.boat,'use','PAN'),false)
 assert.ok(s.world.held('PAN'))
 assert.ok(!s.crewReady)
 assert.equal(interact(s,sites.quay.boat).id,'skipper')
 s.awake=true
 for(const room of ['island','quay']){
  interact(s,sites[s.room].boat)
  assert.equal(s.room,room)
  const n=hit(s,...anchor(room,sites[room].freight))
  const item=s.world.at(square(room,n))
  assert.equal(item.id,cup.id)
  assert.equal(s.world.child(item).id,tea.id)
 }
 interact(s,sites.quay.freight,'take')
 assert.equal(s.world.child(s.world.held(cup.id)).id,tea.id)
})

test('every compass route has a return in its own world',()=>{
 const opposite={N:'S',S:'N',W:'E',E:'W'}
 for(const [room,edges] of Object.entries(links)){
  for(const [d,to] of Object.entries(edges))assert.equal(links[to][opposite[d]],room)
 }
})

test('a receiver on a work surface keeps the same actions as on a bare tile',()=>{
 const {counter,dish}=sites.bakery
 for(const n of [counter,dish,at(5,3),at(6,5)]){
  const s=start(undefined,{bakery:{[n]:'CUP'}})
  travel(s,'bakery',at(6,4))
  assert.ok(s.world.apply([['TEA',pack]]))
  assert.deepEqual(worldOutcomes(s,n,'TEA').map(o=>o.key),['Join','Put in'])
  assert.equal(interact(s,n,'use','TEA'),false)
  assert.ok(s.world.held('TEA'))
  assert.ok(interact(s,n,'Join','TEA'))
  assert.equal(s.world.at(square('bakery',n)).word,'TEACUP')
 }
})

test('handoffs preserve the underlying operation and result of a direct transfer',()=>{
 const {counter,baker}=sites.bakery
 for(const n of [counter,baker]){
  const s=start()
  travel(s,'bakery',at(6,4))
  const bowl=s.world.at(square('bakery',counter))
  assert.ok(s.world.apply([['FLOUR',pack],['BUTTER',inside(bowl)]]))
  const [outcome]=worldOutcomes(s,n,'FLOUR')
  assert.equal(outcome.operation,'Mix')
  assert.equal(interact(s,n,outcome.key,'FLOUR'),'BATTER')
  assert.equal(s.world.child(bowl).word,'BATTER')
 }
})
