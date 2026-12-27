import test from 'node:test'
import assert from 'node:assert/strict'
import {start,travel,interact,tileItem,worldOutcomes} from './town-engine.js'
import {at,sites} from './town-map.js'
import {pack} from './town-world.js'
import {TownSession} from './town-interactions.js'
import {bindInventory,drive} from './tools/town-replay.js'
import {checkpoint} from './town-checkpoints.js'
import {checkTown} from './tools/town-fuzz.js'
import {encodePassword,decodePassword} from './password.js'

const {board,chef,setting,supper}=sites.diner
function diner(...words){
 const s=start(undefined,{diner:{[supper]:'PLATE'}})
 travel(s,'diner',at(1,5))
 assert.ok(s.world.apply(words.map(word=>[word,pack])))
 return s
}

for(const [first,last] of [['EGG','ONION'],['ONION','EGG']]){
 test('breakfast with '+first+' first can be reclaimed, then finished via either target',()=>{
  const s=diner(first,last,'SPRING','PLANTS'),g=new TownSession(s)
  const play=(...step)=>assert.ok(drive(g,bindInventory(s,step)))
  const original=s.world.held(first)
  play('use',first,'chef')
  assert.equal(tileItem(s,board).id,original.id)
  play('go','W')
  play('tap','cab')
  play('tap','board')
  assert.equal(s.world.held(first).id,original.id)
  play('use',first,'board')
  const before=s.world.snapshot()
  for(const n of [board,chef])assert.equal(worldOutcomes(s,n,last)[0].word,'OMELETTE')
  assert.deepEqual(s.world.snapshot(),before)
  play('use',last,first==='EGG'?'chef':'board')
  assert.equal(tileItem(s,board).word,'OMELETTE')
  assert.ok(!s.world.held(last)&&!s.world.held(first))
  assert.ok(s.world.held('SPRING')&&s.world.held('PLANTS'))
  assert.equal(s.conversations.chef,undefined)
  play('tap','board')
  const plate=tileItem(s,supper)
  play('use','OMELETTE','supper')
  assert.equal(tileItem(s,supper),plate)
  assert.ok(!s.world.held('OMELETTE'))
  play('tap','supper')
  assert.equal(s.world.held('PLATE').id,plate.id)
 })
}

test('counter service leaves a choice between eating and setting down breakfast',()=>{
 const s=diner('OMELETTE')
 assert.deepEqual(worldOutcomes(s,setting,'OMELETTE').map(o=>o.key),['Eat','Place'])
 assert.equal(interact(s,setting,'use','OMELETTE'),false)
 assert.equal(interact(s,setting,'Place','OMELETTE'),'')
 assert.equal(interact(s,setting,'take'),'OMELETTE')
 assert.equal(interact(s,setting,'Eat','OMELETTE').id,'chef')
 assert.ok(!s.world.held('OMELETTE'))
})

test('an occupied worktop leaves both the previous item and the offered ingredient alone',()=>{
 const s=diner('EGG','TROUSER PRESS','ONION')
 interact(s,board,'use','TROUSER PRESS')
 const before=s.world.snapshot()
 assert.equal(interact(s,board,'use','ONION'),false)
 assert.match(interact(s,chef,'use','EGG').lines.join(' '),/fresh egg/i)
 assert.deepEqual(s.world.snapshot(),before)
 interact(s,board,'take')
 interact(s,chef,'use','EGG')
 assert.match(interact(s,board,'use','ONION').lines.join(' '),/omelette/i)
 assert.match(interact(s,chef).lines.join(' '),/bread/)
})

test('one allotment harvest pays for one breakfast, including after a saved game',()=>{
 const s=checkpoint('allotment'),g=new TownSession(s)
 for(const step of [
  ['tap','aubergines'],['split','EGGPLANTS'],['tap','onions'],['split','SPRING ONION'],
  ['go','E'],['go','E'],['tap','cab'],['use','EGG','chef'],['use','ONION','board'],['tap','board']
 ]){
  assert.ok(drive(g,bindInventory(s,step)))
  checkTown(s)
 }
 const breakfast=s.world.held('OMELETTE')
 assert.ok(breakfast)
 for(let i=0;i<2;i++){
  const reply=interact(s,chef,'use',breakfast.id)
  assert.match(reply.lines.join(' '),/cut it up/)
  assert.equal(s.world.held('OMELETTE'),breakfast)
 }
 interact(s,setting,'Eat',breakfast.id)
 checkTown(s)
 const restored=decodePassword(encodePassword(s))
 checkTown(restored)
 assert.equal(restored.meals.OMELETTE,1)
 assert.match(interact(restored,chef).lines.join(' '),/bread/)
 assert.equal(interact(restored,setting,'Eat',breakfast.id),false)
 assert.equal(restored.meals.OMELETTE,1)
})
