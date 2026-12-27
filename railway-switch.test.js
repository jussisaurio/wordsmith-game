import {pressRoute} from './tools/town-paths.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {slot,square} from './town-world.js'
import {bindInventory,drive} from './tools/town-replay.js'
import {switched,lubricated} from './rail-story.js'

import {checkTown} from './tools/town-fuzz.js'
import {interact,pairOutcomes,worldOutcomes} from './town-engine.js'

test('press, show the chef, split, service the switch and press again',()=>{
  const s=checkpoint('works'),game=new TownSession(s)
  const play=(...steps)=>steps.forEach(step=>{
   assert.ok(drive(game,bindInventory(s,step)))
   checkTown(s)
  })
  play(['go','W'],['go','S'],['go','W'],['tap','barTop'],...pressRoute())
  assert.deepEqual(pairOutcomes(s,'TROUSER PRESS','OLIVE'),[])
  play(['split','TROUSER PRESS'])
  const press=s.world.held('PRESS')
  for(const args of [['PRESS','OLIVE'],['OLIVE','PRESS']]){
   assert.deepEqual(pairOutcomes(s,...args),[])
   game.combine(...args.map(word=>s.world.held(word).id))
   assert.ok(s.world.held('OLIVE')&&!s.world.held('OIL'))
  }
  play(['go','E'],['go','E'],['use','PRESS','bedside'],['use','OLIVE','bedside'])
  assert.equal(s.world.byId(press.id).at,square('veniceEast',s.sites.veniceEast.bedside))
  assert.ok(s.world.held('OLIVE OIL')&&!s.world.held('OIL'))
  play(['go','W'],['go','N'],['go','E'],['tap','cab'])
  for(const lubricant of ['OLIVE OIL','OIL']){
   if(lubricant==='OIL')play(['split','OLIVE OIL'])
   const held=s.world.held(lubricant)
   const reply=interact(s,s.sites.diner.chef,'use',held.word)
   assert.match(reply.lines.join(' '),/Keep it/)
   assert.equal(s.world.held(lubricant).id,held.id)
   assert.equal(s.conversations.chef,undefined)
  }
  play(['go','W'],['go','S'],['pair','OLIVE','OIL'])
  const bottle=s.world.held('OLIVE OIL')
  for(const target of ['points','tess']){
   const reply=interact(s,s.sites.freight[target],'use',bottle.word)
   assert.equal(reply.id,'tess')
   assert.equal(s.world.held(bottle.word).id,bottle.id)
   assert.ok(!lubricated(s)&&!switched(s))
  }
  play(['split','OLIVE OIL'])
  const held=s.world.held('OIL')
  play(['use','OIL','points'])
  assert.ok(lubricated(s)&&!switched(s))
  play(['go','N'],['go','S'],['tap','points'])
  assert.ok(switched(s))
  play(['tap','points'])
  assert.ok(lubricated(s)&&!switched(s))
  assert.deepEqual(s.world.byId(held.id),{...held,at:slot('freight',s.sites.freight.points,'service')})
  play(['go','N'],['go','W'],['go','S'],['go','E'],['use','OLIVE','bedside'])
  assert.ok(s.world.held('OLIVE OIL'))
})

test('a placed winepress cannot produce a second oil while one exists',()=>{
 const s=checkpoint('bar'),game=new TownSession(s)
 const steps=[
  ...pressRoute(),['split','TROUSER PRESS'],['go','E'],['go','E'],
  ['tap','drinks'],['split','WINEGLASS'],['pair','PRESS','WINE'],['use','GLASS','bedside'],
  ['go','W'],['go','W']
 ]
 for(const step of steps){
  assert.ok(drive(game,bindInventory(s,step)))
  checkTown(s)
 }
 const play=(...steps)=>steps.forEach(step=>{
  assert.ok(drive(game,bindInventory(s,step)))
  checkTown(s)
 })
 play(['use','WINEPRESS',96],['tap','barTop'])
 const olive=s.world.held('OLIVE')
 assert.ok(!s.objects.venice[s.sites.venice.barTop])
 play(['use','OLIVE','barTop'],['tap','barTop'])
 assert.equal(s.world.held('OLIVE').id,olive.id)
 play(['use','OLIVE',96],['split','OLIVE OIL'])
 assert.deepEqual(worldOutcomes(s,96,'OLIVE'),[])
 play(['use','OIL','barTop'])
 assert.deepEqual(worldOutcomes(s,96,'OLIVE'),[])
 play(['tap','barTop'],['go','E'],['go','N'],['tap','groom'])
 play(['pair','ROSE','OIL'],['go','S'],['go','W'])
 assert.ok(s.world.held('ROSE OIL'))
 assert.deepEqual(worldOutcomes(s,96,'OLIVE'),[])
 assert.equal(s.objects.venice[96],'WINEPRESS')
})

test('dragging a garnish onto a placed press animates only that machine',async t=>{
 const {draw}=await import('./town-view.js')
 const {createCanvas}=await import('@napi-rs/canvas')
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{delete globalThis.OffscreenCanvas})
 const s=checkpoint('bar'),events=[],game=new TownSession(s,e=>events.push(e))
 for(const step of [...pressRoute(),['split','TROUSER PRESS'],['use','PRESS',96],['drag','barTop',96]]){
  assert.ok(drive(game,bindInventory(s,step)))
  checkTown(s)
 }
 const {n,result,effect}=events.at(-1)
 assert.equal(effect,'crank')
 assert.equal(result.motion,'press')
 assert.equal(n,96)
 assert.ok(s.world.held('OLIVE OIL'))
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
 assert.ok(s.world.held('PRESS')&&s.world.held('OLIVE OIL'))
 assert.deepEqual(frame(motion),frame())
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

test('the groom replaces a pressed rose without duplicating loose or compounded roses',()=>{
 const fresh=checkpoint('station')
 assert.ok(!fresh.world.all().some(i=>i.word==='ROSE'))
 const meet=()=>interact(fresh,fresh.sites.station.groom)
 const gift=meet()
 assert.equal(gift.exchange.received,'ROSE')
 assert.match(gift.lines.join(' '),/Pip.*rose/)
 assert.ok(fresh.world.held('ROSE'))
 assert.doesNotMatch(meet().lines.join(' '),/rose/)
 checkTown(fresh)
 for(const tint of [false,true]){
  const s=checkpoint('colour'),game=new TownSession(s)
  const play=(...steps)=>steps.forEach(step=>{
   assert.ok(drive(game,bindInventory(s,step)))
   checkTown(s)
  })
  if(tint)play(['go','E'],['use','DYE','projector'],['go','W'])
  play(['go','W'])
  const chat=()=>interact(s,s.sites.station.groom)
  assert.match(chat().lines.join(' '),/rose/)
  assert.ok(s.world.held('ROSE'))
  checkTown(s)
  play(['go','S'],['go','E'],['tap','drinks'],['split','WINEGLASS'],['pair','ROSE','WINE'],['go','W'],['go','N'])
  assert.ok(s.world.held('ROSE WINE'))
  chat()
  assert.ok(!s.world.held('ROSE'))
  play(['split','ROSE WINE'],['use','ROSE',80])
  chat()
  assert.ok(!s.world.held('ROSE'))
  checkTown(s)
 }
})

test('the chef distinguishes a trouser press from both working presses without taking them',()=>{
 const s=checkpoint('bar'),game=new TownSession(s)
 const play=(...steps)=>steps.forEach(step=>{
  assert.ok(drive(game,bindInventory(s,step)))
  checkTown(s)
 })
 play(...pressRoute(),['go','E'],['go','E'],['tap','drinks'],['split','WINEGLASS'],
  ['go','W'],['go','N'],['go','E'],['tap','cab'])
 const reply=interact(s,s.sites.diner.chef,'use','TROUSER PRESS')
 assert.match(reply.lines.join(' '),/trousers/)
 play(['split','TROUSER PRESS'])
 for(const word of ['PRESS','WINEPRESS']){
  if(word==='WINEPRESS')play(['pair','PRESS','WINE'])
  const reply=interact(s,s.sites.diner.chef,'use',word)
  assert.match(reply.lines.join(' '),/lovely press/)
  assert.ok(s.world.held(word))
  checkTown(s)
 }
})

test('the bar displays the current item and clears when it is taken',async t=>{
 const {draw}=await import('./town-view.js')
 const {createCanvas}=await import('@napi-rs/canvas')
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{delete globalThis.OffscreenCanvas})
 const s=checkpoint('bar'),game=new TownSession(s)
 const play=step=>assert.ok(drive(game,bindInventory(s,step)))
 const counter=()=>{
  const ctx=createCanvas(480,320).getContext('2d')
  draw(ctx,s,.55,{from:s.pos,last:0,face:'down',hover:-1,reduceMotion:true})
  return ctx.getImageData(260,80,24,18).data
 }
 const olive=counter()
 play(['tap','barTop'])
 const empty=counter()
 assert.notDeepEqual(empty,olive)
 for(const step of [['go','E'],['go','E'],['tap','drinks'],['go','W'],['go','W']])play(step)
 play(['use','WINEGLASS','barTop'])
 const glass=counter()
 assert.notDeepEqual(glass,empty)
 assert.notDeepEqual(glass,olive)
 play(['tap','barTop'])
 assert.deepEqual(counter(),empty)
})
