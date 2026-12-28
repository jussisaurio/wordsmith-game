import test from 'node:test'
import assert from 'node:assert/strict'
import {rooms,labels,residentAt} from '../venice-map.js'
import {decodeVenice,encodeVenice} from '../venice-password.js'
import {Venice} from '../venice-engine.js'
import {arrival,crossings,crossing,replay,player} from './venice-play.js'

test('resuming before each crossing action preserves its effects, dialogue, queued scenes and final state',()=>{
 for(const route of crossings()){
  replay(crossing(route).actions,({before,action,state,events})=>{
   const copy=decodeVenice(encodeVenice(new Venice(before)))
   assert.ok(copy,action.join(' '))
   const result=player(copy).play(action)
   assert.deepEqual(result,events)
   assert.deepEqual(copy.save(),state.save())
  })
 }
})

test('moving residents have one location and a name, including between ports',()=>{
 const sites=Object.values(rooms).flatMap(room=>Object.keys(room.sites))
 assert.equal(sites.length,new Set(sites).size)
 const keys=['landed','abdicated','linaAboard','linaHome','awakeBill','clearBell']
 for(let bits=0;bits<2**keys.length;bits++){
  const flags=Object.fromEntries(keys.map((k,i)=>[k,!!(bits&(1<<i))]))
  const occupied=new Map()
  for(const id of sites){
   const actor=residentAt(id,flags)
   if(!actor)continue
   assert.ok(labels[actor],id)
   assert.ok(!occupied.has(actor),actor+' at '+id+' and '+occupied.get(actor))
   occupied.set(actor,id)
  }
  assert.equal(occupied.has('lina'),!flags.linaAboard)
  assert.equal(occupied.get('captain'),flags.landed?'skipper':'captain')
  assert.equal(occupied.has('king')&&occupied.has('mate'),false)
  for(const actor of ['porter','vera'])assert.ok(occupied.has(actor))
 }
})

test('the first playable state follows the whole arrival, while supplied saves resume directly',()=>{
 const expected=new Venice()
 const events=[expected.intro()]
 for(let page;(page=expected.nextScene());)events.push(page)
 const {state,opening}=arrival()
 assert.deepEqual(opening,events)
 assert.deepEqual(state.save(),expected.save())
 assert.equal(state.nextScene(),undefined)
 const first=['tap','captain']
 const reply=player(expected).play(first)
 assert.deepEqual(player().play(first),reply)
 replay([first],step=>assert.deepEqual(step.events,reply))
 const old=new Venice()
 const prior=old.save()
 assert.deepEqual(player(old).state.save(),prior)
})
