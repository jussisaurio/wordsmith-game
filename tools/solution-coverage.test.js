import test from 'node:test'
import assert from 'node:assert/strict'
import {routeFor} from './town-paths.js'
import {matePose} from '../town-engine.js'
import {replay} from './town-fuzz.js'

const join=(a,b)=>['pair',a,b,'Join']
const path=routeFor(0)
const before=key=>path.slice(0,path.findIndex(a=>a.includes(key)))
function play(actions){
 const r=replay(actions)
 assert.ifError(r.issue)
 return r.g.state
}
const hive=['tap','hive']
const opening=[['tap','WHEELBARROW'],['split','WHEELBARROW'],['go','S'],['tap','spring'],['tap','FLOWERBED'],['go','W'],['tap','TEACUP'],['split','TEACUP'],['go','N'],['tap','BUTTERFLY']]
const flower=[['split','FLOWERBED']],butter=[['split','BUTTERFLY']],cup=[...butter,join('BUTTER','CUP')]
for(const [w,make] of Object.entries({
 FLOWERBED:[],FLOWER:flower,BUTTERCUP:cup,'WATER BUTTERCUP':[...cup,join('WATER','BUTTERCUP')],
 'FIRE-WHEEL':[['go','E'],['go','E'],['tap','FIRECRACKER'],['split','FIRECRACKER'],['go','W'],['go','W'],join('FIRE','WHEEL')],CUPFLOWER:[...flower,join('CUP','FLOWER')],
 BUTTERFLOWER:[...flower,...butter,join('BUTTER','FLOWER')],
 'BUTTERFLY FLOWER':[...flower,join('BUTTERFLY','FLOWER')]
}))test(w+' opens first access to honeycomb',()=>{
 const s=play([...opening,...make,['use',w,'hive'],hive])
 assert.ok(s.world.held('HONEYCOMB'))
 assert.ok(s.world.all().some(i=>i.word===w&&i.at!=='pack'))
})

test('bake in PAN, carry HONEY CAKE, wake the mate with it and deliver to Pip',()=>{
 const p=[...before('bed'),['split','HONEYCOMB'],['go','E'],['go','E'],['tap','counter'],['use','PAN','counter'],
 ...path.slice(path.findIndex(a=>a[2]==='counter'),path.findIndex(a=>a[2]==='output')).map(a=>a[1]==='BOWL'?['use','PAN','oven']:a),
 ['use','HONEY','output'],['go','W'],['go','W'],['use','HONEY CAKE','bed'],['wait',9],['tap','HONEY CAKE'],['go','E'],['go','E'],['go','N'],['tap','boat'],['use','HONEY CAKE','pip'],['split','HONEY CAKE'],['tap','pip']]
 const s=play(p)
 assert.equal(s.ending,'CAKE',JSON.stringify(s.world.all()))
})

for(const w of ['HONEY','HONEYFLOWER'])test(w+' wakes crew after reclaiming the lure',()=>{
 const p=before('bed')
 p.splice(-1,0,['tap','FLOWER'],['split','HONEYCOMB'])
 if(w==='HONEYFLOWER')p.push(join('HONEY','FLOWER'))
 const s=play([...p,['use',w,'bed'],['wait',9]])
 assert.ok(s.awake)
})

test('the firecracker leaves a retrievable snack and the same sniff can lead to different outcomes',()=>{
 const arrival=[['go','E'],['tap','FIRECRACKER'],['split','FIRECRACKER'],['go','W'],['go','S'],['tap','FLOWERBED'],['go','W']]
 const r=replay(arrival)
 assert.ifError(r.issue)
 const s=r.g.state
 const crumb=s.world.held('CRACKER'),fire=s.world.held('FIRE')
 const step=(...action)=>assert.ok(r.step(action),action.join(' '))
 step('use','CRACKER','bed')
 assert.equal(matePose(s).phase,'sniff')
 step('wait',4)
 assert.equal(matePose(s).phase,'sleep')
 step('tap','CRACKER')
 assert.ok(s.world.held(crumb.id))
 step('go','N')
 step('use','FLOWERBED','hive')
 step('tap','hive')
 step('go','S')
 step('use','HONEYCOMB','bed')
 assert.equal(matePose(s).phase,'sniff')
 step('wait',9)
 assert.ok(s.crewReady)
 assert.ok(s.world.held(fire.id))
})

for(const spread of ['HONEY BUTTER','BUTTER CRACKER']){
 test('reclaim '+spread+' after serving the snack, bake with WOOD FIRE and deliver',()=>{
  const r=replay(before('hive'))
  // Start at the orchard after crafting the rotor and splitting the flowerbed.
  assert.ifError(r.issue)
  const step=(...a)=>assert.ok(r.step(a),JSON.stringify(a))
  const s=r.g.state
  assert.equal(s.room,'orchard')
  step('go','E');step('go','E');step('tap','FIRECRACKER');step('tap','WOOD')
  step('go','W');step('go','W')
  step('pair','FIRECRACKER','FLOWER','Join')
  step('use','FIRECRACKER FLOWER','hive');step('tap','hive')
  step('tap','FIRECRACKER FLOWER');step('split','FIRECRACKER FLOWER')
  step('split','FIRECRACKER');step('split','HONEYCOMB')
  const other=spread==='HONEY BUTTER'?'CRACKER':'HONEY'
  step('pair',...spread.split(' '),'Join')
  step('pair',spread,other,'Join')
  step('go','S');step('use','HONEY BUTTER CRACKER','bed');step('wait',10)
  assert.ok(s.crewReady)
  step('tap','HONEY BUTTER CRACKER');step('split','HONEY BUTTER CRACKER')
  assert.ok(s.world.held(other)&&s.world.held(spread))
  step('split',spread)
  step('go','E');step('go','E')
  step('use','BUTTER','counter');step('use','FLOUR','counter')
  step('tap','counter');step('use','BOWL','oven')
  r.g.combine(s.world.held('WOOD').id,s.world.held('FIRE').id)
  r.g.resolve(r.g.outcomes.find(o=>o.word==='WOOD FIRE').key)
  step('use','WOOD FIRE','oven');step('wait',4)
  step('use','WHEELBARROW','output');step('go','N');step('tap','boat');step('tap','table')
  assert.equal(s.ending,'CAKE')
 })
}
