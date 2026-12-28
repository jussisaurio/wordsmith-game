import test from 'node:test'
import assert from 'node:assert/strict'
import {TownSession} from './town-interactions.js'
import {ChapterSession} from './chapter-session.js'
import {approaches} from './chapter-grid.js'
import {route} from './venice-map.js'
import {square} from './town-world.js'

test('town stops a drag during approach without stopping the record',()=>{
 const events=[],session=new TownSession(undefined,event=>events.push(event))
 const s=session.state,from=91
 assert.ok(s.world.apply([['BIRD',square(s.room,from)]]))
 const bird=session.pickup(from)
 assert.ok(bird)
 s.record={pair:[],time:0,side:0}
 session.carry(from,103)
 session.tick(.04)
 assert.equal(session.focus,from)
 session.stop()
 const pos=s.pos
 session.tick(3)
 assert.equal(s.pos,pos)
 assert.equal(session.pickup(from),bird)
 assert.equal(s.record,null)
 assert.equal(events.filter(e=>e.effect==='honk').length,1)
 assert.equal(session.focus,undefined)
})

test('a long frame delivers one animated town step',()=>{
 const steps=[],town=new TownSession(undefined,event=>steps.push(event))
 let arrivals=0
 town.walk(91,0,()=>arrivals++)
 town.tick(2)
 assert.equal(steps.length,1)
 assert.equal(town.state.pos,96)
 assert.equal(arrivals,0)
 for(let i=0;i<10;i++)town.tick(.12)
 assert.equal(town.state.pos,91)
 assert.equal(arrivals,1)
})

test('a long frame completes an interpolated walk across the quay exactly once',()=>{
 const state={room:'quay',pos:97,route(n){return route(this.room,this.pos,n,()=>true)}}
 const session=new ChapterSession(state)
 let arrivals=0
 session.walk(approaches.W,0,()=>arrivals++)
 session.tick(2)
 assert.equal(state.pos,approaches.W)
 assert.equal(arrivals,1)
 session.tick(2)
 assert.equal(arrivals,1)
})

import {checkpoint} from './town-checkpoints.js'
import {sites,at} from './town-map.js'
import {Venice} from './venice-engine.js'
import {rooms} from './venice-map.js'

const samples=[
 ['village',()=>new TownSession(),at(3,5),'WHEELBARROW','WHEEL','BARROW'],
 ['junction',()=>new TownSession(checkpoint('allotment')),sites.allotment.onions,'SPRING ONION','SPRING','ONION'],
 ['lagoon',()=>{const s=new Venice();s.travel('baths',88);return new ChapterSession(s)},rooms.baths.sites.board,'SPRINGBOARD','SPRING','BOARD']
]
for(const [chapter,make,n,whole,left,right] of samples){
 test(chapter+' shares the same world gestures and retains each source identity',()=>{
  for(const verb of [undefined,'hold','take']){
   const session=make(),s=session.state
   const item=session.pickup(n)
   assert.equal(item?.word,whole)
   session.target(n,verb)
   for(let i=0;i<60&&session.path;i++)session.tick(.14)
   if(verb==='hold'){
    assert.ok(s.world.held(left))
    assert.equal(s.world.at(item.at)?.word,right)
    assert.ok(!s.world.byId(item.id))
   }else{
    assert.equal(s.world.held(item.id)?.word,whole)
    assert.ok(!s.world.at(item.at))
   }
  }
 })
}

test('dropping on a doorway cannot silently carry the player through it',()=>{
 const s=new Venice(), session=new ChapterSession(s)
 s.travel('glassworks',97)
 session.carry(rooms.glassworks.sites.bottle,75)
 session.tick(6)
 assert.equal(s.room,'glassworks')
 assert.ok(s.world.held('BOTTLE'))
 session.target(75)
 session.tick(6)
 assert.equal(s.room,'palace')
})
