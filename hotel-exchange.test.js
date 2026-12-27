import test from 'node:test'
import assert from 'node:assert/strict'
import {choices,interact,pickup,separate,start,tileItem,travel} from './town-engine.js'
import {at,sites} from './town-map.js'
import {pack} from './town-world.js'
import {TownSession} from './town-interactions.js'
import {bindInventory,drive} from './tools/town-replay.js'

const {valet,nell}=sites.venice
const {ned}=sites.veniceEast

test('both proprietors tell their side in either order, even after an early exchange',()=>{
 for(const order of [[nell,ned],[ned,nell],[]]){
  const s=start()
  const visit=n=>{
   travel(s,n===ned?'veniceEast':'venice',at(7,6))
   return interact(s,n).lines.join(' ')
  }
  for(const n of order){
   const lines=visit(n)
   if(n===ned)assert.match(lines,/only pair of trousers.*two hundred years.*knees.*cloak/)
   else assert.match(lines,/divorce.*take down.*trousers.*washing line/)
  }
  travel(s,'venice',at(7,6))
  assert.equal(interact(s,valet).motion,'shelve')
  assert.ok(separate(s,'TROUSER PRESS'))
  travel(s,'veniceEast',at(7,6))
  assert.equal(interact(s,ned,'use','TROUSER').motion,'dress')
  if(!order.length){
   assert.match(visit(ned),/kept those trousers for two hundred years/)
   assert.match(visit(nell),/divorce.*washing line/)
  }
  for(let i=0;i<3;i++)assert.doesNotMatch(visit(ned),/knees|cloak/)
 }
})

test('hotel stock stays with its owner until the full transaction commits',()=>{
 const s=start()
 travel(s,'venice',at(7,6))
 const press=tileItem(s,valet)
 assert.equal(pickup(s,valet),undefined)
 assert.equal(interact(s,valet,'take'),false)
 assert.equal(interact(s,valet).id,'nell')
 assert.equal(s.world.held(press.word).id,press.id)
 assert.equal(interact(s,valet),false)
 assert.ok(separate(s,press.id))
 assert.equal(interact(s,valet),false)
 travel(s,'veniceEast',at(7,6))
 const cloak=tileItem(s,ned),trouser=s.world.held('TROUSER')
 assert.equal(pickup(s,ned),undefined)
 assert.equal(interact(s,ned,'take'),false)
 assert.deepEqual(choices(s,ned,'PRESS'),['Show'])
 assert.equal(interact(s,ned,'use','PRESS').id,'ned')
 assert.equal(tileItem(s,ned),cloak)
 assert.equal(s.world.held('TROUSER'),trouser)
 assert.deepEqual(choices(s,ned,trouser.id),['Give'])
 assert.ok(s.world.apply([['CLOAK',pack]]))
 assert.equal(interact(s,ned,'Give',trouser.id),false)
 assert.equal(tileItem(s,ned),cloak)
 assert.equal(s.world.held('TROUSER'),trouser)
 assert.ok(s.world.apply([[s.world.held('CLOAK'),null]]))
 assert.equal(interact(s,ned,'Give',trouser.id).id,'ned')
 assert.equal(tileItem(s,ned).id,trouser.id)
 assert.equal(s.world.held('CLOAK').id,cloak.id)
 assert.equal(interact(s,ned,'take'),false)
 assert.deepEqual(choices(s,ned,'PRESS'),['Show'])
})

test('a guest can reassemble the press, offer it intact, and still trade after splitting',()=>{
 const s=start(),events=[]
 const game=new TownSession(s,e=>events.push(e.result))
 travel(s,'venice',at(7,6))
 const play=(...actions)=>{
  for(const input of actions)assert.ok(drive(game,bindInventory(s,input)),JSON.stringify(input))
 }
 play(['tap','valet'],['split','TROUSER PRESS'],['pair','PRESS','TROUSER'],
  ['go','E'],['go','E'],['use','TROUSER PRESS','ned'])
 assert.ok(s.world.held('TROUSER PRESS'))
 assert.equal(tileItem(s,ned).word,'CLOAK')
 play(['split','TROUSER PRESS'],['use','TROUSER','ned'])
 assert.equal(tileItem(s,ned).word,'TROUSER')
 assert.ok(s.world.held('CLOAK'))
 assert.ok(s.world.held('PRESS'))
 assert.deepEqual(events.filter(e=>e?.motion).map(e=>[e.motion,e.speaker]),[['shelve','Nell'],['dress','Ned']])
})
