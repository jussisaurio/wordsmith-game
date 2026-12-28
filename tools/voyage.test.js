import test from 'node:test'
import assert from 'node:assert/strict'
import {matchVoyage,voyage,sailingRoutes} from './voyage.js'
import {veniceScripts} from './venice-dialogue.js'

test('all supported crossings have pointer targets, including the boarding close-up',()=>{
 for(const route of [...sailingRoutes,'visits']){
  const {moves}=voyage(route)
  assert.ok(moves.every(move=>move.commands.every(Boolean)))
  assert.equal(moves.at(-1).expected.at(-1).scene,'End of this playtest')
 }
})

test('the replay checks the source identity even when a modifier changes a speaker label',()=>{
 const plan=voyage('visits')
 const frames=[]
 const film=scene=>frames.push({kind:'film',scene},{kind:'film',scene})
 for(const name of plan.leadIn)film(name)
 function observe({kind,scene,line,speaker}){
  if(kind==='film')film(scene)
  else frames.push({kind,scene,line,speaker})
 }
 plan.opening.forEach(observe)
 for(const {scene,action,commands,expected} of plan.moves){
  frames.push({kind:'room',scene,action,commands})
  expected.forEach(observe)
 }
 const lookup=matchVoyage(frames,plan),cards=veniceScripts().map(row=>row.card)
 for(const {script} of plan.pages){
  const card=cards.find(c=>c.script===script)
  assert.ok(lookup(card),script)
  assert.equal(lookup({...card,id:'unrelated'}),undefined)
 }
 const corrupt=(find,update)=>{
  const copy=structuredClone(frames)
  const i=copy.findIndex(find)
  assert.ok(i!==-1)
  update(copy,i)
  assert.throws(()=>matchVoyage(copy,plan))
 }
 corrupt(f=>f.action==='tap flag',(copy,i)=>copy.splice(i,1))
 corrupt(f=>f.kind==='dialogue',(copy,i)=>{copy[i].speaker='Other'})
 corrupt(f=>f.kind==='room',(copy,i)=>{copy[i].commands=['click 0 0']})
 corrupt(f=>f.scene==='reunion',(copy,i)=>copy.splice(i,1))
 corrupt(f=>f.kind==='dialogue',(copy,i)=>{copy[i].scene='Unrelated'})
})
