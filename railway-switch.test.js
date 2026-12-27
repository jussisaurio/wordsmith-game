import test from 'node:test'
import assert from 'node:assert/strict'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {slot,square} from './town-world.js'
import {bindInventory,drive} from './tools/town-replay.js'
import {switched,lubricated} from './rail-story.js'

import {checkTown} from './tools/town-fuzz.js'
import {pairOutcomes,worldOutcomes} from './town-engine.js'

for(const lubricant of ['OIL','OLIVE OIL']){
 test('make '+lubricant+' and service the switch',()=>{
  const s=checkpoint('works'),game=new TownSession(s)
  const play=(...steps)=>steps.forEach(step=>{
   assert.ok(drive(game,bindInventory(s,step)))
   checkTown(s)
  })
  play(['go','W'],['go','S'],['go','W'],['tap','barTop'],['go','E'],['go','E'],['tap','valet'])
  assert.deepEqual(pairOutcomes(s,'TROUSER PRESS','OLIVE'),[])
  play(['split','TROUSER PRESS'])
  const press=s.world.held('PRESS')
  for(const args of [['PRESS','OLIVE'],['OLIVE','PRESS']]){
   assert.deepEqual(pairOutcomes(s,...args),[])
   game.combine(...args.map(word=>s.world.held(word).id))
   assert.ok(s.world.held('OLIVE')&&!s.world.held('OIL'))
  }
  play(['use','PRESS','valet'],['use','OLIVE','valet'])
  assert.equal(s.world.byId(press.id).at,square('veniceEast',s.sites.veniceEast.valet))
  assert.ok(!s.world.held('OLIVE')&&s.world.held('OIL'))
  play(['go','W'],['go','W'])
  if(lubricant==='OLIVE OIL')play(['tap','barTop'],['pair','OLIVE','OIL'])
  play(['go','E'],['go','N'],['go','E'],['go','S'])
  const held=s.world.held(lubricant)
  assert.ok(held)
  play(['use',lubricant,'points'])
  assert.ok(lubricated(s)&&!switched(s))
  play(['go','N'],['go','S'],['tap','points'])
  assert.ok(switched(s))
  play(['tap','points'])
  assert.ok(lubricated(s)&&!switched(s))
  assert.deepEqual(s.world.byId(held.id),{...held,at:slot('freight',s.sites.freight.points,'service')})
 })
}

test('a placed winepress cannot produce a second oil while one exists',()=>{
 const s=checkpoint('bar'),game=new TownSession(s)
 const steps=[
  ['tap','cocktail'],['split','WINEGLASS'],
  ['go','E'],['go','E'],['use','GLASS','bedside'],
  ['tap','valet'],['split','TROUSER PRESS'],['pair','PRESS','WINE'],
  ['go','W'],['go','W']
 ]
 for(const step of steps){
  assert.ok(drive(game,bindInventory(s,step)))
  checkTown(s)
 }
 assert.deepEqual(worldOutcomes(s,s.sites.venice.barTop,'WINEPRESS'),[])
 const play=(...steps)=>steps.forEach(step=>{
  assert.ok(drive(game,bindInventory(s,step)))
  checkTown(s)
 })
 play(['use','WINEPRESS',96],['tap','barTop'])
 const olive=s.world.held('OLIVE')
 play(['tap','barTop'],['use','OLIVE','cocktail'],['tap','barTop'])
 assert.ok(!s.world.held('OLIVE'))
 play(['tap','cocktail'])
 assert.equal(s.world.held('OLIVE').id,olive.id)
 play(['use','OLIVE',96],['tap','barTop'])
 assert.deepEqual(worldOutcomes(s,96,'OLIVE'),[])
 play(['use','OIL','cocktail'])
 assert.deepEqual(worldOutcomes(s,96,'OLIVE'),[])
 play(['tap','cocktail'],['pair','OLIVE','OIL'],['tap','barTop'])
 assert.ok(s.world.held('OLIVE OIL')&&!s.world.held('OLIVE'))
 play(['split','OLIVE OIL'])
 assert.ok(s.world.held('OIL')&&s.world.held('OLIVE'))
 assert.equal(s.objects.venice[96],'WINEPRESS')
})

test('dragging a garnish onto a placed press animates only that machine',async t=>{
 const {draw}=await import('./town-view.js')
 const {createCanvas}=await import('@napi-rs/canvas')
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{delete globalThis.OffscreenCanvas})
 const s=checkpoint('hotel'),events=[],game=new TownSession(s,e=>events.push(e))
 for(const step of [['tap','valet'],['split','TROUSER PRESS'],['go','W'],['go','W'],['use','PRESS',96],['drag','barTop',96]]){
  assert.ok(drive(game,bindInventory(s,step)))
  checkTown(s)
 }
 const {n,result,effect}=events.at(-1)
 assert.equal(effect,'crank')
 assert.equal(result.motion,'press')
 assert.equal(n,96)
 assert.ok(s.world.held('OIL'))
 const motion={n,kind:result.motion,tool:result.tool,room:s.room,time:0}
 function frame(motion,reduceMotion=false){
  const c=createCanvas(480,320),ctx=c.getContext('2d')
  draw(ctx,s,.55,{from:s.pos,last:0,face:'down',hover:-1,motion,reduceMotion})
  return ctx.getImageData(192,188,32,40).data
 }
 assert.notDeepEqual(frame(motion),frame())
 assert.deepEqual(frame(motion,true),frame())
 assert.deepEqual(frame({...motion,tool:-1}),frame())
 assert.ok(drive(game,['tap',96]))
 assert.ok(s.world.held('PRESS')&&s.world.held('OIL'))
 assert.deepEqual(frame(motion),frame())
})

test('the bar serves single olives, including after a return and after servicing the track',()=>{
 const s=checkpoint('loop'),game=new TownSession(s)
 assert.ok(switched(s))
 const play=(...steps)=>steps.forEach(step=>{
  assert.ok(drive(game,bindInventory(s,step)))
  checkTown(s)
 })
 play(['go','W'],['go','S'],['go','W'])
 const before=s.world.all().length
 play(['tap','barTop'])
 const first=s.world.held('OLIVE')
 assert.equal(s.world.all().length,before+1)
 play(['use','OLIVE','barTop'])
 assert.equal(s.world.all().length,before)
 assert.ok(!s.world.held('OLIVE'))
 play(['tap','barTop'])
 assert.notEqual(s.world.held('OLIVE').id,first.id)
 assert.equal(s.objects.venice[s.sites.venice.barTop],'OLIVE')
})

test('greyscale signals change silhouettes at the platform, shed and switch',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas')
 const {monochrome}=await import('./monochrome.js')
 const {works,platformClock}=await import('./works-art.js')
 const {freight}=await import('./freight-art.js')
 for(const [x,y,paint] of [
  [444,28,(c,on)=>platformClock(c,0,'running',on)],
  [444,28,(c,on)=>works(c,0,0,on)],
  [112,86,(c,on)=>freight(c,0,{switched:on,lubricated:true},null,Infinity,true)]
 ]){
  for(const on of [false,true]){
   const c=createCanvas(480,320).getContext('2d')
   paint(c,on)
   monochrome(c)
   const intensity=(dx,dy)=>c.getImageData(x+dx,y+dy,1,1).data[0]
   assert.equal(intensity(0,0)>200,!on)
   assert.equal(intensity(0,6)>200,on)
  }
 }
})
