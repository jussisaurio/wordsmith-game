import test from 'node:test'
import assert from 'node:assert/strict'
import {TownSession} from './town-interactions.js'
import {at,route,exits,canPlace} from './town-map.js'
import {pack,square} from './town-world.js'
import {start,advance} from './town-engine.js'
import {notice} from './town-process.js'
import {createCatalog} from './town-catalog.js'
import {commute} from './town-rules.js'

const local=createCatalog({BARRICADE:{tags:['obstacle']}})
const finish=g=>{for(let i=0;i<60&&g.path;i++)g.tick(.14);assert.ok(!g.path)}

test('a deployed obstacle blocks keyboard steps, reroutes walking and can be retrieved',()=>{
 const s=start(local),g=new TownSession(s)
 const blocked=s.pos+1,dest=blocked+1
 assert.ok(s.world.apply([['BARRICADE',pack]]))
 const item=s.world.held('BARRICADE')
 g.target(blocked,null,item.id);finish(g)
 assert.equal(s.world.at(square(s.room,blocked)).id,item.id)
 const origin=s.pos
 g.move('E');g.tick(.2);g.move(null)
 assert.equal(s.pos,origin)
 g.target(dest)
 assert.equal(g.path.steps.length,4)
 assert.ok(!g.path.steps.includes(blocked))
 finish(g)
 assert.equal(s.pos,dest)
 g.target(blocked);finish(g)
 assert.equal(s.world.held(item.id).id,item.id)
 g.move('W');g.tick(.2)
 assert.equal(s.pos,blocked)
})

test('a blocked narrow path allows collecting the fence from either side',()=>{
 const s=start(local,{}),g=new TownSession(s)
 const n=at(8,5)
 s.pos=n-1
 const wall=Array.from({length:6},(_,i)=>at(8,i+3))
 assert.ok(s.world.apply(wall.map(k=>['BARRICADE',square('mill',k)])))
 assert.equal(route('mill',s.pos,n+1,0,s.world),null)
 assert.deepEqual(route('mill',s.pos,n,1,s.world),[])
 assert.deepEqual(route('mill',n+1,n,1,s.world),[])
 g.target(n);finish(g)
 assert.ok(s.world.held('BARRICADE'))
 assert.deepEqual(route('mill',s.pos,n+1,0,s.world),[n,n+1])
 for(const room of commute.rooms)for(const e of exits(room)){
  assert.equal(canPlace(room,e.approach),false)
 }
})

test('the first mate detours around obstacles both before and after waking',()=>{
 const s=start(local,{})
 const a=at(3,5),b=at(7,5)
 assert.ok(s.world.apply([['BARRICADE',square('square',a)]]))
 notice(s,commute.start)
 assert.ok(!s.journey.strides.some(step=>step.room==='square'&&step.to===a))
 advance(s,commute.sniff+commute.rise+.05)
 assert.ok(s.journey.strides.some(step=>step.room==='quay'&&step.to===b))
 assert.ok(s.world.apply([['BARRICADE',square('quay',b)]]))
 for(let i=0;s.journey&&i<500;i++){
  const j=s.journey
  const step=j.strides[Math.floor((j.elapsed-j.delay-commute.rise)/commute.stride)]
  assert.ok(!step||step.room!=='quay'||step.to!==b)
  advance(s,.05)
 }
 assert.ok(s.crewReady)
})

test('BAR and BED become a portable obstacle until recovered and split',()=>{
 const s=start(),g=new TownSession(s)
 assert.ok(s.world.apply([['BAR',pack],['BED',pack]]))
 g.combine(s.world.held('BAR').id,s.world.held('BED').id)
 const fence=s.world.held('BARBED')
 const n=s.pos+1
 g.target(n,null,fence.id);finish(g)
 assert.equal(route(s.room,s.pos,n,0,s.world),null)
 g.target(n);finish(g)
 g.separate(fence.id)
 assert.deepEqual(s.bag,['BAR','BED'])
 assert.deepEqual(route(s.room,s.pos,n,0,s.world),[n])
})

test('restoring a barrier to its origin respects the same occupancy rule as placing it',()=>{
 const s=start(local,{mill:{98:'BARRICADE'}}),g=new TownSession(s)
 g.target(98);finish(g)
 g.target(98);finish(g)
 assert.equal(s.pos,98)
 const item=s.world.held('BARRICADE')
 g.select(item.id)
 g.target(98);finish(g)
 assert.equal(s.world.at(square(s.room,98)),undefined)
 assert.ok(s.world.held(item.id))
})
