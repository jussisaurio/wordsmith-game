import test from 'node:test'
import assert from 'node:assert/strict'
import {start,travel,interact} from './town-engine.js'
import {at,sites} from './town-map.js'
import {fixtures} from './town-rules.js'
import {pack} from './town-world.js'
import {failedOffer} from './town-lines.js'
import {playScene,sourcePage,lastBeatStart} from './venice-lines.js'

test('a trade stays with the owner and reveals on the handover after extra turns',()=>{
 const gift={...fixtures.ned.gift,
  before:[{text:'A',after:[['hero','B']]}],
  first:{text:'C',after:[['hero','D']]},after:['E']}
 const s=start(undefined,undefined,{rules:{veniceEast:{ned:{...fixtures.ned,gift}}}})
 travel(s,'veniceEast',at(7,6))
 assert.ok(s.world.apply([['PANTS',pack]]))
 const result=interact(s,sites.veniceEast.ned,'use','PANTS')
 assert.equal(result.id,'ned')
 assert.deepEqual(result.lines,['A','B','C','D','E'])
 assert.deepEqual(result.actors.map(actor=>actor.speaker),['Ned','Wordsmith','Ned','Wordsmith','Ned'])
 assert.deepEqual(result.exchange,{given:'PANTS',received:'NOTE',page:2})
 assert.ok(s.world.held('NOTE'))
})

test('changing who speaks leaves the outcome caption attached to the recipient',()=>{
 const result=failedOffer('baker','FLOUR','declined',{speaker:'hero',text:'A'})
 assert.equal(result.actors[0].id,'hero')
 assert.equal(result.outcome.text,'Baker won’t accept FLOUR.')
 assert.deepEqual(result.lines,['A'])
})

test('extra Venice turns hold their beat and the final handover starts on its first page',()=>{
 const scene=playScene([['alba',{text:'A',after:[['hero','B']]}],
  ['ida','C'],['alba',{speaker:'hero',text:'D',after:[['alba','E']]}]])
 assert.deepEqual(scene,[['alba','A'],['hero','B'],['ida','C'],['hero','D'],['alba','E']])
 assert.deepEqual(scene.map((_,page)=>sourcePage(scene,page)),[0,0,1,2,2])
 assert.equal(lastBeatStart(scene),3)
})
