import {pressRoute} from './tools/town-paths.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {cameraState,projection} from './railway-photo.js'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {drive,bindInventory} from './tools/town-replay.js'
import {worldOutcomes} from './town-engine.js'
import {checkTown} from './tools/town-fuzz.js'

test('the first departure can go straight to sea and the second to the ship',()=>{
 const s=checkpoint('station'), game=new TownSession(s)
 assert.deepEqual(s.bag,[])
 assert.deepEqual(projection(s),{reel:'station',subject:'lighthouse'})
 const route=[
  ['go','W'],['tap','onions'],['split','SPRING ONION'],
  ['use','ONION','onions'],['go','E'],
  ['go','S'],['go','W'],...pressRoute(),['split','TROUSER PRESS'],['go','E'],['go','E'],
  ['use','TROUSER','ned'],['use','PRESS','bedside'],['go','W'],['go','W'],['use','CLOAK','gramophone'],['go','E'],['go','N'],['pair','CLOCK','SPRING'],['use','CLOCK SPRING','regulator'],
  ['tap','groom'],['go','S'],['go','W'],['tap','barTop'],['go','E'],['go','E'],['tap','drinks'],
  ['use','OLIVE','bedside'],['split','OLIVE OIL'],['use','ROSE','bedside'],['go','W'],['go','N'],['go','E'],['go','S'],['use','OIL','points'],['tap','points'],['go','N'],
  ['tap','cab'],['tap','supper'],
  ['split','WINEGLASS'],['pair','GLASS','PLATE'],['go','W'],
  ['go','E'],['use','DYE','projector'],['go','W'],['tap','porter'],['accept'],
  ['use','GLASS PLATE','back'],['tap','crank'],['tap','shutter'],['tap','back'],
  ['tap','porter'],['accept'],['go','E'],['use','SLIDE','projector'],
  ['go','W'],['tap','porter'],['accept']
 ]
 for(const input of route){
  const action=bindInventory(s,input)
  assert.ok(action&&drive(game,action),JSON.stringify([input,s.room,s.bag]))
  checkTown(s)
 }
 assert.ok(s.departed)
 assert.equal(s.world.held('SLIDE').subject,'lighthouse')
 assert.equal(projection(s).reel,'ship')
 assert.equal(s.trips,1)
 assert.equal(s.lastRide,'sea')
})

test('loose items can join on the nightstand',()=>{
 const s=checkpoint('bar'), game=new TownSession(s)
 for(const input of [...pressRoute(),['split','TROUSER PRESS'],['go','E'],['go','E'],['use','PRESS','bedside']]){
  assert.ok(drive(game,bindInventory(s,input)))
 }
 assert.equal(worldOutcomes(s,s.sites.veniceEast.bedside,'TROUSER')[0]?.word,'TROUSER PRESS')
 assert.ok(drive(game,bindInventory(s,['use','TROUSER','bedside'])))
 assert.ok(drive(game,['tap','bedside']))
 assert.ok(s.world.held('TROUSER PRESS'))
})

for(const plate of ['GLASS PLATE','PLATE GLASS'])
test('the pier retains the '+plate+' and beacon setting across return trips',()=>{
 const s=checkpoint('colour'),arrivals=[]
 let remark
 const game=new TownSession(s,e=>{
  if(e.result?.pier)arrivals.push(e.result.pier)
  if(e.result?.id==='projectionist')remark=e.result.lines
 })
 function run(...actions){
  for(const input of actions){
   const action=bindInventory(s,input)
   assert.ok(action&&drive(game,action),JSON.stringify([input,s.room,s.bag]))
   checkTown(s)
  }
 }
 run(['go','W'],['go','S'],['go','E'],['tap','drinks'],['go','W'],['go','N'],['go','E'],['tap','cab'],['tap','supper'],['split','WINEGLASS'])
 game.combine(s.world.held('GLASS').id,s.world.held('PLATE').id)
 game.resolve(game.outcomes.find(o=>o.word===plate).key)
 const blank=s.world.held(plate)
 run(['go','W'],['go','E'],['use',plate,'projector'])
 assert.deepEqual(projection(s),{reel:'station',blank:true})
 assert.deepEqual(remark,['Lovely bit of glass. Shame there’s no photograph on it.'])
 assert.equal(s.world.held('SLIDE').subject,'monochrome')
 run(['use','SLIDE','projector'])
 assert.equal(s.world.held(plate).id,blank.id)
 run(['use','DYE','projector'],['go','W'],['tap','porter'],['accept'])
 assert.equal(s.room,'coast')
 run(['use',plate,'back'],['tap','shutter'])
 assert.equal(cameraState(s).subject,'rocks')
 assert.equal(s.objects.coast[s.sites.coast.back],'SLIDE')
 run(['tap','crank'],['tap','porter'])
 game.declineOffer()
 assert.equal(s.room,'coast')
 run(['tap','porter'],['accept'])
 assert.equal(s.room,'works')
 run(['tap','porter'],['accept'])
 assert.equal(s.room,'coast')
 assert.equal(arrivals.at(-1).plate,true)
 assert.equal(arrivals.at(-1).beam,'ship')
 assert.equal(arrivals.at(-1).subject,'rocks')
 run(['tap','shutter'])
 assert.equal(cameraState(s).subject,'ship')
 run(['tap','back'])
 assert.ok(s.world.held('SLIDE'))
 run(['tap','porter'],['accept'],['go','E'],['use','SLIDE','projector'],['go','W'],['tap','porter'],['accept'])
 assert.ok(s.departed)
})

test('Gull Rock has its own landing, a return journey and a reusable slide',()=>{
 const subject='rocks'
 const s=checkpoint('lighthouse'),journeys=[]
 const game=new TownSession(s,e=>{
  if(e.result?.sequence==='departure')journeys.push(e.result)
 })
 const run=(...inputs)=>{
  for(const input of inputs){
   assert.ok(drive(game,bindInventory(s,input)),JSON.stringify([input,s.room,s.bag]))
   checkTown(s)
  }
 }
 run(['tap','porter'],['accept'],['go','W'],['go','S'],['go','E'],['tap','drinks'],
     ['go','W'],['go','N'],['go','E'],['tap','cab'],['tap','supper'],
     ['split','WINEGLASS'],['pair','GLASS','PLATE'],['go','W'],['tap','porter'],['accept'])
 run(['use','GLASS PLATE','back'])
 run(['tap','shutter'],['tap','crank'],['tap','back'])
 assert.equal(s.world.held('SLIDE').subject,subject)
 run(['tap','porter'],['accept'],['go','E'],['use','SLIDE','projector'])
 assert.deepEqual(projection(s),{reel:'rocks',subject})
 run(['go','W'],['tap','porter'],['accept'])
 assert.equal(s.room,'rocks')
 run(['tap','gull'])
 assert.ok(!s.departed)
 run(['tap','porter'],['accept'],['go','E'],['use','SLIDE','projector'])
 assert.equal(s.world.held('SLIDE').subject,subject)
 assert.equal(journeys.at(-1).route,'home')
 assert.deepEqual(journeys.at(-1).screen,journeys.at(-2).screen)
 run(['go','W'],['tap','porter'],['accept'],['use','SLIDE','back'])
 run(['tap','shutter'],['tap','back'])
 assert.equal(s.world.held('SLIDE').subject,'ship')
})
