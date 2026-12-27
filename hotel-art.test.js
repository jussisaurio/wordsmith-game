import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {start,travel,interact,separate} from './town-engine.js'
import {at,sites} from './town-map.js'
import {draw,drawPortrait,hit,identify} from './town-view.js'

test('the press lifts without disturbing the laundry, and Ned wears the same outfit in dialogue and in the room',t=>{
 const old=globalThis.OffscreenCanvas
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{if(old)globalThis.OffscreenCanvas=old;else delete globalThis.OffscreenCanvas})
 const s=start(),room=createCanvas(480,320).getContext('2d'),face=createCanvas(32,32).getContext('2d')
 const paint=(kind,time=0,reduceMotion=false)=>{
  draw(room,s,2,{from:s.pos,last:0,motion:{room:s.room,kind,time:2-time},reduceMotion})
 }
 const pixels=(x,y,w,h)=>room.getImageData(x,y,w,h).data
 const portrait=()=>{
  drawPortrait(face,s,'ned',2)
  return face.getImageData(0,0,32,32).data
 }
 const {valet}=sites.venice,{ned}=sites.veniceEast
 travel(s,'venice',at(7,6))
 for(const [x,y] of [[68,77],[80,93],[94,105]])assert.equal(hit(s,x,y),valet)
 assert.equal(identify(s,valet),'TROUSER PRESS')
 assert.notEqual(hit(s,216,83),valet)
 paint()
 const press=()=>pixels(67,79,23,30),laundry=()=>pixels(36,18,90,35)
 const before=press(),linen=laundry()
 interact(s,sites.venice.nell)
 const request=interact(s,valet)
 paint(request.motion,.25)
 assert.deepEqual(press(),before)
 travel(s,'allotment',at(7,5))
 assert.ok(interact(s,sites.allotment.aubergines,'take'))
 assert.ok(separate(s,'EGGPLANTS'))
 travel(s,'venice',at(7,6))
 assert.ok(interact(s,sites.venice.gramophone,'use','PLANTS'))
 travel(s,'veniceEast',at(7,6))
 assert.ok(interact(s,ned,'use','PANTS'))
 travel(s,'venice',at(7,6))
 const take=interact(s,valet,'use','NOTE')
 assert.equal(take.motion,'handoff')
 paint(take.motion,0)
 assert.deepEqual(press(),before)
 paint(take.motion,.25)
 assert.notDeepEqual(press(),before)
 assert.deepEqual(laundry(),linen)
 paint(take.motion,2)
 const cleared=press()
 assert.notDeepEqual(cleared,before)
 paint(take.motion,0,true)
 assert.deepEqual(press(),cleared)
 assert.ok(separate(s,'TROUSER PRESS'))
 travel(s,'veniceEast',at(7,6))
 assert.equal(identify(s,ned),'Ned')
 paint()
 const body=()=>pixels(317,138,38,20)
 const wrapped=body(),cloaked=portrait()
 const trade=interact(s,ned,'use','TROUSER')
 paint(trade.motion,0)
 assert.deepEqual(body(),wrapped)
 paint(trade.motion,0,true)
 assert.notDeepEqual(body(),wrapped)
 assert.notDeepEqual(portrait(),cloaked)
 assert.equal(identify(s,ned),'Ned')
 for(const data of [before,wrapped,body(),cloaked,portrait()]){
  for(let i=0;i<data.length;i+=4)assert.ok(data[i]===data[i+1]&&data[i]===data[i+2])
 }
})
