import test from 'node:test'
import assert from 'node:assert/strict'
import {inside,pack,slot,square} from './town-world.js'
import {start,interact,travel} from './town-engine.js'
import {sites} from './town-map.js'
import {advance,kitchenAt,millAt,ready,supplied,transferPlan} from './town-process.js'
import {kitchen,mill} from './town-rules.js'

function town(stock,spec){
 const annex={...sites.mill,...sites.bakery}
 const s=start(undefined,stock,{production:spec,sites:{...sites,annex}})
 travel(s,'annex',100)
 return s
}

test('a transfer binds both vessels even when only their contents would move',()=>{
 for(const moved of ['BOWL','CUP']){
  const s=start(undefined,{}),w=s.world
  assert.ok(w.apply([['BOWL',pack],['CUP',pack]]))
  const bowl=w.held('BOWL'),cup=w.held('CUP')
  assert.ok(w.apply([['WATER',inside(bowl)]]))
  const preview=transferPlan(s,bowl,cup)
  assert.equal(preview.verb,'Pour')
  assert.ok(w.apply([[w.held(moved),square('inn',33)]]))
  const before=w.snapshot()
  assert.equal(preview.commit(),false)
  assert.equal(transferPlan(s,bowl,cup),undefined)
  assert.deepEqual(w.snapshot(),before)
  assert.equal(w.child(bowl).word,'WATER')
  assert.equal(w.child(cup),undefined)
 }
})

test('two identical mill layouts keep separate drives, progress, outlets and events',()=>{
 const second={...mill,room:'annex'}
 const s=town({mill:{[mill.input]:'FLYWHEEL'}},{mills:[mill,second]})
 assert.ok(s.world.apply([['WATERWHEEL',pack],['CUP',pack]]))
 assert.notEqual(interact(s,mill.input,'use','WATERWHEEL'),false)
 assert.notEqual(interact(s,mill.outlet,'use','CUP'),false)
 const a=millAt(s,square('mill',mill.input)),b=millAt(s,mill.input)
 assert.equal(a.mill,s.mill)
 assert.equal(b,millAt(s,mill.outlet))
 assert.equal(b.drive,'WATERWHEEL')
 const events=[]
 advance(s,8,event=>events.push(event))
 assert.equal(b.milled,true)
 assert.equal(s.world.child(s.world.at(b.outlet)).word,'FLOUR')
 assert.equal(s.milled,false)
 assert.equal(s.bin.amount,0)
 assert.equal(interact(s,mill.input,'take'),'WATERWHEEL')
 assert.equal(b.drive,null)
 travel(s,'mill',100)
 assert.notEqual(interact(s,mill.input),false)
 advance(s,8,event=>events.push(event))
 assert.equal(s.milled,true)
 assert.equal(s.bin.amount,1)
 assert.equal(b.bin.amount,0)
 assert.deepEqual(events.map(e=>[e.effect,e.room,e.n]),[['mill','annex',mill.outlet],['mill','mill',mill.outlet]])
})

test('ovens use local fuel, ingredients, timers and output shelves',()=>{
 const second={...kitchen,room:'annex',seconds:5}
 const s=town({bakery:{[kitchen.work]:'PAN'},annex:{[kitchen.work]:'BOWL'}},{kitchens:[kitchen,second]})
 const a=kitchenAt(s,square('bakery',kitchen.work)),b=kitchenAt(s,kitchen.output)
 assert.equal(b,kitchenAt(s,kitchen.work))
 const load=oven=>['BATTER',inside(s.world.at(oven.work))]
 const fuel=oven=>['WOOD',slot(oven.rule.room,oven.rule.work,'fuel')]
 const light=oven=>['FIRE',slot(oven.rule.room,oven.rule.work,'ignition')]
 assert.ok(s.world.apply([load(b),fuel(b),light(a)]))
 assert.equal(ready(s),false)
 assert.ok(ready(s,b)&&supplied(s,b))
 advance(s,10)
 assert.equal(a.baking,0)
 assert.equal(b.baking,0)
 assert.ok(s.world.apply([load(a),fuel(a),light(b)]))
 const events=[]
 advance(s,2.5,e=>events.push(e))
 assert.ok(s.baked)
 assert.equal(b.baking,.5)
 assert.equal(interact(s,kitchen.work,'take'),false)
 travel(s,'bakery',100)
 assert.equal(interact(s,kitchen.work,'take'),'PAN')
 assert.equal(s.world.at(a.output).word,'CAKE')
 assert.equal(s.world.at(b.output),undefined)
 advance(s,2.5,e=>events.push(e))
 assert.equal(s.world.at(b.output).word,'CAKE')
 assert.deepEqual(events.filter(e=>e.effect).map(e=>e.room),['bakery','annex'])
})

test('an occupied outlet cannot swallow another machine’s product',()=>{
 const s=town({mill:{[mill.input]:'WATERWHEEL'}},{mills:[mill]})
 const m=millAt(s,square('mill',mill.input))
 assert.ok(s.world.apply([['FLOUR',m.storage]]))
 advance(s,10)
 assert.equal(m.milled,false)
 assert.ok(s.world.apply([[s.world.at(m.storage),pack]]))
 advance(s,10)
 assert.ok(m.milled)
 assert.equal(s.world.at(m.storage).word,'FLOUR')
 assert.ok(s.world.held('FLOUR'))
})

test('two machines cannot claim the same fixture',()=>{
 assert.throws(()=>town({},{mills:[mill,{...mill,input:mill.input+1}]}),/Two production ports/)
})

test('the tray shows exactly the available pickup across a stopped and restarted batch',async t=>{
 const {createCanvas}=await import('@napi-rs/canvas')
 const {draw,anchor,hit}=await import('./town-view.js')
 const {pickupWord,defaultAction}=await import('./town-engine.js')
 const original=globalThis.OffscreenCanvas
 globalThis.OffscreenCanvas=function(w,h){return createCanvas(w,h)}
 t.after(()=>{if(original)globalThis.OffscreenCanvas=original;else delete globalThis.OffscreenCanvas})
 const s=start(undefined,{mill:{[mill.input]:'WATERWHEEL'}})
 const c=createCanvas(480,320).getContext('2d')
 const [x,y]=anchor(s.room,mill.outlet)
 const tray=()=>{
  draw(c,s,1,{from:s.pos,last:0,face:'down'})
  return c.getImageData(x-16,y-10,32,20).data
 }
 const empty=tray()
 advance(s,4.8)
 assert.ok(s.mill.progress>.95&&!s.milled)
 assert.equal(interact(s,mill.input,'take'),'WATERWHEEL')
 advance(s,10)
 assert.equal(pickupWord(s,mill.outlet),undefined)
 assert.deepEqual(tray(),empty)
 assert.notEqual(interact(s,mill.input,'use','WATERWHEEL'),false)
 advance(s,3)
 assert.equal(interact(s,mill.input,'take'),'WATERWHEEL')
 assert.notDeepEqual(tray(),empty)
 const n=hit(s,x,y)
 assert.equal(pickupWord(s,n),'FLOUR')
 assert.equal(interact(s,n,defaultAction(s,n)),'FLOUR')
 assert.deepEqual(tray(),empty)
})
