import test from 'node:test'
import assert from 'node:assert/strict'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {gateOpen,previewComplete} from './wedding-cast.js'
import {sites} from './town-map.js'
import {hit} from './town-view.js'
import {pack} from './town-world.js'
import {homophone,demonstration} from './gramophone.js'
import {checkTown} from './tools/town-fuzz.js'

function setup(){
 const s=checkpoint('station'),events=[]
 const g=new TownSession(s,e=>events.push(e))
 function tap(x,y,word){
  if(word)g.select(s.world.held(word).id)
  g.target(hit(s,x,y))
  for(let i=0;i<80&&g.path;i++)g.tick(.13)
  assert.ok(!g.path)
 }
 return {s,g,events,tap,play:word=>tap(80,178,word)}
}

test('silent on arrival, one gag per request, no demo words in inventory',()=>{
 const {s,g,play,events}=setup(),before=s.world.all()
 for(let i=0;i<100;i++)g.tick(.1)
 assert.equal(s.record,undefined)
 assert.equal(events.filter(e=>e.effect==='honk').length,0)
 for(const pair of [...demonstration,demonstration[0]]){
  play()
  assert.deepEqual(s.record.pair,pair)
  assert.equal(homophone(pair[0]),pair[1])
  for(let i=0;i<40;i++)g.tick(.1)
  assert.equal(s.record,null)
 }
 assert.equal(events.filter(e=>e.effect==='honk').length,4)
 assert.deepEqual(s.world.all(),before)
})

test('the printed quay, playable key and latch share one consumable word',()=>{
 const {s,g,tap,play}=setup()
 tap(240,100)
 assert.ok(s.world.held('QUAY'))
 tap(456,176,'QUAY')
 assert.ok(!gateOpen(s))
 g.move('E')
 for(let i=0;i<6;i++)g.tick(.13)
 g.move(null)
 assert.notEqual(s.pos,sites.station.exitGate)
 play('QUAY')
 assert.ok(s.world.held('KEY'))
 assert.ok(!s.world.held('QUAY'))
 play('KEY')
 assert.ok(!s.world.held('KEY'))
 play('QUAY')
 tap(456,176,'KEY')
 assert.ok(gateOpen(s))
 assert.ok(!s.world.held('KEY'))
 assert.equal(s.world.at('tile:station:'+sites.station.photograph),undefined)
 assert.ok(!previewComplete(s))
 tap(471,177)
 assert.ok(previewComplete(s))
 g.move('W');g.tick(.13);g.move(null)
 assert.ok(!previewComplete(s))
 g.move('E');g.tick(.13);g.move(null)
 assert.ok(previewComplete(s))
 checkTown(s)
})

test('a different pair can play from either side and invalid words are untouched',()=>{
 const {s,play}=setup()
 const water=s.world.held('WATER')
 play('WATER')
 assert.equal(water,s.world.held('WATER'))
 assert.ok(s.world.apply([['FLOWER',pack]]))
 play('FLOWER')
 assert.ok(s.world.held('FLOUR'))
 play('FLOUR')
 assert.ok(s.world.held('FLOWER'))
})

test('all record frames leave the canvas transform intact',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas')
 const {recordArt}=await import('./station-art.js')
 const ctx=createCanvas(480,320).getContext('2d')
 for(const tracks of [...demonstration,['QUAY','KEY'],['FLOWER','FLOUR']]){
  for(const side of [0,1]){
   recordArt(ctx,{pair:tracks,time:1.3,side},1,false)
   const {a,b,c,d,e,f}=ctx.getTransform()
   assert.deepEqual([a,b,c,d,e,f],[1,0,0,1,0,0])
  }
 }
})

test('the station adds its two discoveries only after arrival',async()=>{
 const {journal}=await import('./town-journal.js')
 const book=journal(null),original=book.read().total
 book.visit('station')
 book.hear('QUAY')
 book.record(['KEY'])
 assert.equal(book.read().total,original+2)
 assert.deepEqual(book.read().words,['KEY','QUAY'])
})
