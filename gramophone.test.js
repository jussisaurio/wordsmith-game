import {at,floor,supportsPlacement} from './town-geometry.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {sites} from './town-map.js'
import {hit} from './town-view.js'
import {pack} from './town-world.js'
import {stationWords,homophone,pairs,flipTime,flightTime} from './gramophone.js'
import {checkTown} from './tools/town-fuzz.js'
import {drive} from './tools/town-replay.js'

function setup(name='station'){
 const s=checkpoint(name),events=[]
 const g=new TownSession(s,e=>events.push(e))
 function tap(x,y,word){
  if(word)g.select(s.world.held(word).id)
  g.target(hit(s,x,y))
  for(let i=0;i<80&&g.path;i++)g.tick(.13)
  assert.ok(!g.path)
 }
 return {s,g,events,tap,play:word=>tap(336,90,word)}
}

test('plants split from the allotment harvest play in both directions',()=>{
 const {s,g,tap,play}=setup()
 assert.ok(drive(g,['go','W']))
 assert.equal(s.room,'allotment')
 tap(112,208)
 g.separate(s.world.held('EGGPLANTS').id)
 assert.deepEqual(g.inventory.map(i=>i.word).sort(),['EGG','PLANTS'])
 assert.ok(drive(g,['go','E']))
 assert.equal(s.room,'station')
 assert.ok(drive(g,['go','S']))
 assert.ok(drive(g,['go','W']))
 play('PLANTS')
 assert.ok(s.world.held('PANTS'))
 assert.ok(!s.world.held('PLANTS'))
 play('PANTS')
 assert.ok(s.world.held('PLANTS'))
 assert.ok(!s.world.held('PANTS'))
 checkTown(s)
})

test('the whole harvest plays backwards and splits just like hand-made egg pants',()=>{
 const {s,g,tap,play}=setup('allotment')
 tap(112,208)
 for(const dir of 'ESW')assert.ok(drive(g,['go',dir]))
 for(const word of ['EGGPLANTS','EGG PANTS','EGGPLANTS']){
  play(word)
  assert.deepEqual(s.record.pair,[word,homophone(word)])
  assert.deepEqual(s.bag,[homophone(word)])
  checkTown(s)
 }
 g.separate(s.world.held('EGG PANTS').id)
 assert.deepEqual([...s.bag].sort(),['EGG','PANTS'])
 play('PANTS')
 assert.deepEqual([...s.bag].sort(),['EGG','PLANTS'])
 checkTown(s)
})

test('empty play is instrumental and never previews a transformation',()=>{
 const {s,g,play,events}=setup('bar'),before=s.world.all()
 for(let i=0;i<100;i++)g.tick(.1)
 assert.equal(s.record,undefined)
 assert.equal(events.filter(e=>e.effect==='honk').length,0)
 play()
 assert.deepEqual(s.record.pair,[])
 for(let i=0;i<12;i++)g.tick(.1)
 assert.equal(s.record,null)
 assert.equal(events.filter(e=>e.effect==='honk').length,1)
 assert.deepEqual(s.world.all(),before)
})

test('a different pair can play from either side and invalid words are untouched',()=>{
 const {s,play}=setup('bar')
 assert.ok(s.world.apply([['WATER',pack]]))
 const water=s.world.held('WATER')
 play('WATER')
 assert.equal(water,s.world.held('WATER'))
 assert.ok(s.world.apply([['FLOWER',pack]]))
 play('FLOWER')
 assert.ok(s.world.held('FLOUR'))
 play('FLOUR')
 assert.ok(s.world.held('FLOWER'))
})

test('all record frames leave the canvas transform intact',async t=>{
 const {createCanvas}=await import('@napi-rs/canvas')
 globalThis.OffscreenCanvas=function(w,h){return createCanvas(w,h)}
 t.after(()=>{delete globalThis.OffscreenCanvas})
 const {recordArt}=await import('./record-art.js')
 const {s}=setup('bar')
 const ctx=createCanvas(480,320).getContext('2d')
 for(const tracks of pairs){
  assert.equal(homophone(tracks[0]),tracks[1])
  for(const side of [0,1]){
   for(const reduce of [false,true]){
    ctx.clearRect(0,0,480,320)
    recordArt(ctx,{pair:tracks,time:side*flipTime+.25,side},1,reduce,336,144,s)
    const pixels=ctx.getImageData(275,0,128,172).data
    assert.ok(pixels.some(Boolean))
    assert.equal(pixels.some((v,i)=>i%4<2&&v!==pixels[i+1]),s.world.catalog.has(tracks[side],'pigmented'),tracks[side])
   }
   const {a,b,c,d,e,f}=ctx.getTransform()
   assert.deepEqual([a,b,c,d,e,f],[1,0,0,1,0,0])
  }
 }
})

test('the station has its own discovery total',async()=>{
 const {journal}=await import('./town-journal.js')
 const book=journal(null)
 book.visit('station')
 book.record(['CLOAK'])
 book.record(['CLOCK'])
 assert.equal(book.read().total,stationWords.length)
 assert.deepEqual(book.read().words,['CLOCK','CLOAK'])
})

test('the borrowed cloak fits the hotel rack and plays both ways with no audio listener',()=>{
 const {s,tap,play,g}=setup('cloak')
 assert.ok(s.world.held('CLOAK'))
 play('CLOAK')
 assert.ok(s.world.held('CLOCK'))
 assert.deepEqual(s.record.pair,['CLOAK','CLOCK'])
 for(let i=0;i<5;i++)g.tick(.1)
 assert.equal(s.record.side,1)
 g.tick(flightTime)
 assert.equal(s.record,null)
 play('CLOCK')
 assert.ok(s.world.held('CLOAK'))
 tap(470,176);tap(472,176)
 tap(48,45,'CLOAK')
 assert.equal(s.objects.veniceEast[sites.veniceEast.coatHook],'CLOAK')
 checkTown(s)
})

test('the allotment supplies a separable spring onion',()=>{
 const {s,tap,g}=setup('allotment')
 assert.deepEqual(g.inventory.map(i=>i.word),[])
 tap(368,208)
 g.separate(s.world.held('SPRING ONION').id)
 assert.deepEqual(g.inventory.map(i=>i.word).sort(),['ONION','SPRING'])
 checkTown(s)
})

test('the bar counter separates the horn from Mike and leaves its aisle open',()=>{
 const {s}=setup('bar')
 for(const [x,y,id] of [[330,84,'gramophone'],[345,99,'gramophone'],[372,75,'mike']]){
  assert.equal(hit(s,x,y),sites.venice[id])
 }
 for(let x=9;x<=12;x++){
  const n=at(x,4)
  assert.equal(hit(s,x*32+16,144),n)
  assert.ok(floor('venice',n)&&supportsPlacement('venice',n))
 }
})

test('talking to Mike and playing the horn are independent',()=>{
 const {s,tap,events,play}=setup('bar')
 const talk=()=>{
  tap(372,80)
  const reply=events.at(-1).result
  assert.equal(reply.id,'mike')
  return reply.lines
 }
 const greeting=talk()
 assert.match(greeting[0],/just in THYME/)
 assert.doesNotMatch(greeting.join(' '),/colour|collar/i)
 assert.match(greeting.join(' '),/Fauxnograph/)
 assert.equal(s.record,undefined)
 play()
 assert.deepEqual(s.record.pair,[])
 const second=talk()
 assert.match(second.join(' '),/one KNIGHT/)
 assert.notDeepEqual(second,greeting)
 assert.deepEqual(s.bag,[])
})

test('the same exposure follows an item through transparent icons and placement previews',async t=>{
 const {createCanvas}=await import('@napi-rs/canvas')
 const old=globalThis.OffscreenCanvas
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{if(old)globalThis.OffscreenCanvas=old;else delete globalThis.OffscreenCanvas})
 const {drawItem}=await import('./item-art.js')
 const {draw}=await import('./town-view.js')
 const {s}=setup('bar')
 const c=createCanvas(480,320).getContext('2d')
 for(const [word,colour] of [['CLOAK',false],['DYE',true],['CLOCK',false],['ROSE',true]]){
  c.clearRect(0,0,480,320)
  drawItem(c,s,word)
  const pixels=c.getImageData(0,0,32,32).data
  assert.ok(pixels.some((v,i)=>i%4===3&&v===255))
  assert.equal(pixels[3],0)
  assert.equal(pixels.some((v,i)=>i%4<2&&v!==pixels[i+1]),colour,word)
  assert.ok(s.world.apply([[word,pack]]))
  const hover=at(4,6)
  draw(c,s,1,{face:'up',from:s.pos,last:0,hover,mode:'place',word,itemId:s.world.held(word).id})
  const preview=c.getImageData(135,199,18,18).data
  assert.equal(preview.some((v,i)=>i%4<2&&v!==preview[i+1]),colour,word)
 }
})

test('the record flips and sounds once with or without an input',()=>{
 for(const word of [null,'FLOWER']){
  const {s,g,events,play}=setup('bar')
  if(word)assert.ok(s.world.apply([[word,pack]]))
  play(word)
  assert.deepEqual(s.record.pair,word?['FLOWER','FLOUR']:[])
  g.tick(flipTime-.01)
  assert.equal(s.record.side,0)
  g.tick(.02)
  assert.equal(s.record.side,1)
  g.tick(flightTime)
  assert.equal(s.record,null)
  assert.deepEqual(events.filter(e=>['needle','honk'].includes(e.effect)).map(e=>e.effect),['needle','honk'])
 }
})
