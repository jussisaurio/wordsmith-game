import test from 'node:test'
import assert from 'node:assert/strict'
import {ChapterSession} from './chapter-session.js'
import {Venice} from './venice-engine.js'
import {rooms,stock} from './venice-map.js'
import {TownSession} from './town-interactions.js'
import {checkpoint} from './town-checkpoints.js'
import {projection} from './railway-photo.js'
import {pack as inventory} from './town-world.js'
import {touchPad} from './touch-pad.js'
import {gestures,worldGestures} from './town-gestures.js'

// Run the actual pointer listeners with a deterministic clock. Keep native
// clicks separate because browsers dispatch them after pointerup.
function setup(t, pointerType='mouse',bindings={}){
 const listeners={}, calls=[]
 function node(word){
  return {
   word,style:{setProperty(){}},dataset:{},append(){},setAttribute(){},classList:{add(){},remove(){}},setPointerCapture(){},
   closest(selector){return word&&['#rack','#rack button'].includes(selector)?this:null}
  }
 }
 const canvas=node(),button=node('TEACUP'),other=node('PAN'),pack=node()
 pack.contains=target=>[pack,button,other].includes(target)
 let hit=other,sceneId=9
 const listen=(name,fn)=>{listeners[name]=fn}
 const mocks={
  window:{addEventListener:listen},innerWidth:1000,
  document:{
   addEventListener:listen,querySelector:()=>pack,createElement:()=>node(),
   body:{append(){}},elementFromPoint:()=>hit
  }
 }
 for(const [key,value] of Object.entries(mocks)){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{configurable:true,value})
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key])
 }
 t.mock.timers.enable({apis:['setTimeout','setInterval']})
 const record=type=>(...args)=>calls.push([type,...args])
 const cancel=gestures({canvas,cell:e=>e.clientX>=32?11:7,pickup:()=>({word:button.word,id:sceneId}),aim:record('aim'),
  carry:record('carry'),collectInto:record('collectInto'),combine:record('combine'),separate:record('split'),preview(){},stopWalk(){},...bindings})
 function fire(name,patch={}){
  const event={
   target:button,pointerId:1,isPrimary:true,pointerType,button:0,detail:1,clientX:0,clientY:0,
   preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true},...patch
  }
  listeners[name](event)
  return event
 }
 return {fire,calls,cancel,canvas,pack,other,hover:node=>{hit=node},replace:()=>{sceneId++},tick:ms=>t.mock.timers.tick(ms)}
}

for(const device of ['mouse','touch']){
 test(device+' can drag a word through the pager to a distant ingredient',t=>{
  const {fire,calls,tick,hover,other}=setup(t,device)
  let pages=0
  const down={isConnected:true,click(){pages++},closest:q=>q==='#rackPager button'?down:null}
  fire('pointerdown')
  hover(down)
  fire('pointermove',{clientX:32})
  tick(370)
  assert.equal(pages,1)
  assert.deepEqual(calls,[])
  hover(other)
  fire('pointermove',{clientX:80})
  tick(700)
  fire('pointerup',{clientX:80})
  assert.equal(pages,1)
  assert.deepEqual(calls,[['combine','TEACUP','PAN']])
 })
 test(device+' dropping a world item on a word sends the exact inventory ID and cancels hold',t=>{
  const {fire,calls,tick,canvas,other,hover}=setup(t,device)
  other.key=17
  hover({closest:selector=>other.closest(selector)})
  fire('pointerdown',{target:canvas})
  tick(150)
  fire('pointermove',{target:canvas,clientX:25})
  tick(900)
  assert.deepEqual(calls,[])
  fire('pointerup',{target:canvas,clientX:25})
  assert.ok(fire('click',{target:canvas}).prevented)
  assert.deepEqual(calls,[['collectInto',7,17]])
 })
 test(device+' dropping a world item on empty pack space only picks it up',t=>{
  const {fire,calls,canvas,pack,hover}=setup(t,device)
  fire('pointerdown',{target:canvas})
  fire('pointermove',{target:canvas,clientX:25})
  hover(pack)
  fire('pointerup',{target:canvas,clientX:35})
  assert.deepEqual(calls,[['aim',7,'take']])
 })
 test(device+' primary hold splits exactly once and consumes the follow-up click',t=>{
  const {fire,calls,tick}=setup(t,device)
  fire('pointerdown')
  fire('pointermove',{clientX:3,clientY:2})
  tick(250)
  assert.deepEqual(calls,[])
  tick(900)
  fire('pointerup')
  const click=fire('click')
  assert.ok(click.prevented&&click.stopped)
  assert.deepEqual(calls,[['split','TEACUP']])
  fire('pointerdown')
  tick(80)
  fire('pointerup')
  assert.ok(!fire('click').prevented)
  tick(900)
  assert.equal(calls.length,1)
 })
 test(device+' drag cancels the hold and joins once on drop',t=>{
  const {fire,calls,tick}=setup(t,device)
  fire('pointerdown')
  tick(100)
  fire('pointermove',{clientX:30})
  tick(1200)
  assert.deepEqual(calls,[])
  fire('pointerup',{clientX:30})
  assert.ok(fire('click').prevented)
  assert.deepEqual(calls,[['combine','TEACUP','PAN']])
 })
}

for(const device of ['mouse','touch'])test('holding a world item detaches without a second action on '+device,t=>{
 const {fire,calls,tick,canvas}=setup(t,device)
 const target={target:canvas}
 fire('pointerdown',target)
 tick(900)
 fire('pointerup',target)
 assert.ok(fire('click',target).prevented)
 assert.deepEqual(calls,[['aim',7,'hold']])
})

for(const reason of ['pointercancel','blur','escape']){
 test(reason+' cancels pending hold',t=>{
  const {fire,calls,tick,cancel}=setup(t)
  fire('pointerdown')
  tick(200)
  if(reason==='escape')cancel()
  else fire(reason)
  tick(900)
  fire('pointerup')
  assert.deepEqual(calls,[])
 })
}

test('keyboard activation is preserved when a hold emits no native pointer click',t=>{
 const {fire,calls,tick}=setup(t,'touch')
 fire('pointerdown')
 tick(900)
 fire('pointerup')
 assert.ok(!fire('click',{detail:0}).prevented)
 assert.deepEqual(calls,[['split','TEACUP']])
})

test('secondary mouse presses cannot start a second split timer',t=>{
 const {fire,calls,tick}=setup(t)
 fire('pointerdown',{button:2})
 assert.ok(!fire('contextmenu',{button:2}).prevented)
 tick(900)
 fire('pointerup',{button:2})
 assert.deepEqual(calls,[])
})

test('Escape during a drag suppresses the release click and leaves the next tap intact',t=>{
 const {fire,calls,cancel}=setup(t)
 fire('pointerdown')
 fire('pointermove',{clientX:24})
 cancel()
 fire('pointerup',{clientX:24})
 const click=fire('click')
 assert.ok(click.stopped&&click.prevented)
 assert.deepEqual(calls,[])
 fire('pointerdown')
 fire('pointerup')
 assert.ok(!fire('click').prevented)
})

test('canceling a second touch preserves the primary hold',t=>{
 const {fire,calls,tick}=setup(t,'touch')
 fire('pointerdown')
 tick(180)
 const other={pointerId:2,isPrimary:false}
 fire('pointerdown',other)
 fire('pointercancel',other)
 tick(900)
 fire('pointerup')
 assert.deepEqual(calls,[['split','TEACUP']])
})

for(const mode of ['hold','collect','carry','take']){
 test('replacing a scene item with an identical word cancels '+mode,t=>{
  const {fire,calls,canvas,pack,tick,replace,hover}=setup(t)
  fire('pointerdown',{target:canvas})
  if(mode==='carry')hover(canvas)
  if(mode==='take')hover(pack)
  if(mode!=='hold')fire('pointermove',{target:canvas,clientX:32})
  replace()
  tick(600)
  fire('pointerup',{target:canvas,clientX:32})
  assert.ok(fire('click',{target:canvas}).prevented)
  assert.deepEqual(calls,[])
 })
}

test('a second primary pointer from another device cannot replace a held source',t=>{
 const {fire,calls,tick,canvas}=setup(t,'touch')
 fire('pointerdown',{target:canvas})
 tick(250)
 fire('pointerdown',{pointerId:2,pointerType:'mouse'})
 tick(800)
 assert.deepEqual(calls,[['aim',7,'hold']])
})

for(const device of ['mouse','touch'])test(device+' holds the projected slide, installs another and drags it back out',t=>{
 const s=checkpoint('cinema'),session=new TownSession(s)
 const n=s.sites.cinema.projector,original=session.pickup(n)
 assert.equal(original.subject,'monochrome')
 assert.ok(s.world.apply([['SLIDE',inventory,null,'ship']]))
 const ship=s.world.held('SLIDE')
 const {fire,tick,canvas,other,pack,hover}=setup(t,device,{
  cell:()=>n,pickup:n=>session.pickup(n),aim:(...args)=>session.target(...args),stopWalk:()=>session.pause()
 })
 function settle(){
  for(let i=0;i<60&&session.path;i++)session.tick(.12)
  assert.ok(!session.path)
 }
 const scene={target:canvas}
 fire('pointerdown',scene)
 tick(489)
 assert.equal(session.focus,undefined)
 tick(1)
 assert.equal(session.focus,n)
 fire('pointerup',scene)
 assert.ok(fire('click',scene).prevented)
 settle()
 assert.equal(s.world.held(original.id).subject,'monochrome')
 assert.equal(session.pickup(n),undefined)
 other.word=ship.word
 other.key=ship.id
 function drag(target,destination){
  hover(destination)
  fire('pointerdown',{target})
  fire('pointermove',{target,clientX:32})
  tick(600)
  fire('pointerup',{target,clientX:32})
  assert.ok(fire('click',{target}).prevented)
  settle()
 }
 drag(other,canvas)
 assert.equal(projection(s).reel,'ship')
 assert.equal(session.pickup(n).id,ship.id)
 drag(canvas,pack)
 assert.equal(projection(s).reel,'station')
 assert.equal(s.world.held(ship.id).subject,'ship')
 assert.equal(s.world.held(original.id).subject,'monochrome')
})

for(const device of ['mouse','touch'])test(device+' holds a placed compound to split, drags it to take intact',t=>{
 const s=new Venice(),session=new ChapterSession(s)
 s.travel('glassworks',67)
 const n=rooms.glassworks.sites.amalgam
 const {fire,tick,canvas,pack,hover}=setup(t,device,{
  cell:()=>n,pickup:n=>session.pickup(n),aim:(...args)=>session.target(...args)
 })
 const scene={target:canvas},original=s.tile(n)
 fire('pointerdown',scene)
 tick(500)
 fire('pointerup',scene)
 assert.ok(fire('click',scene).prevented)
 session.tick(3)
 assert.equal(s.tile(n).word,'THERMOMETER')
 assert.ok(s.world.held('MERCURY'))
 session.action('undo')
 hover(pack)
 fire('pointerdown',scene)
 fire('pointermove',{...scene,clientX:32})
 tick(500)
 fire('pointerup',{...scene,clientX:32})
 session.tick(3)
 assert.equal(s.world.held(original.id).word,original.word)
 assert.ok(!s.tile(n))
})

test('every portable Venice source taps into the pack intact',()=>{
 for(const [room,data] of Object.entries(rooms))for(const [site,n] of Object.entries(data.sites)){
  const s=new Venice(),session=new ChapterSession(s)
  s.travel(room,room==='baths'?88:97)
  if(!stock[site]||!s.canPlace(stock[site]))continue
  const original=s.tile(n)
  session.target(n)
  session.tick(3)
  assert.equal(s.world.held(original.id)?.word,original.word,site)
  assert.ok(!s.tile(n))
 }
})

test('a selected word can slide to aim on touch without a second drop or a walk',t=>{
 const {fire,calls,canvas,hover}=setup(t,'touch',{
  pickup:()=>null,selection:()=>({word:'STONE',id:64})
 })
 hover(canvas)
 fire('pointerdown',{target:canvas})
 fire('pointermove',{clientX:40})
 fire('pointerup',{clientX:40})
 assert.ok(fire('click').prevented)
 assert.deepEqual(calls,[['aim',11,'',64]])
})
test('the magnifier keeps the finger clear and stays on screen',async()=>{
 const {lensPosition}=await import('./touch-lens.js')
 for(const [w,h] of [[320,568],[568,320],[390,844],[844,390]]){
  for(let x=0;x<=w;x+=9)for(let y=0;y<=h;y+=7){
   const {left,top}=lensPosition(x,y,w,h)
   assert.ok(left>=0&&top>=0&&left+104<=w&&top+104<=h)
   assert.ok(top>=y+40||top+104<=y-40)
  }
 }
})

test('a swipe on deck cannot trigger a disembark or a release tap',t=>{
 const s=new Venice(),session=new ChapterSession(s,()=>{})
 s.flags.boarded=true
 const {fire,canvas}=setup(t,'touch',{...worldGestures(session),cell:()=>rooms.quay.sites.steamer})
 fire('pointerdown',{target:canvas})
 fire('pointermove',{clientX:21})
 fire('pointerup')
 assert.ok(fire('click').prevented)
 assert.equal(s.flags.boarded,true)
 fire('pointerdown',{target:canvas})
 fire('pointerup')
 assert.ok(!fire('click').prevented)
})

for(const [chapter,make] of [
 ['town',()=>new TownSession()],
 ['Venice',()=>new ChapterSession(new Venice(),()=>{})]
]){
 test(chapter+' pad taps commit one step, buffer a quick turn and stop at room transitions',t=>{
  const session=make(),s=session.state
  const pad={},button={dataset:{step:'E'},closest:()=>button,setPointerCapture(){},classList:{add(){},remove(){}}}
  const document={querySelector:()=>pad}
  for(const [key,value] of Object.entries({document,location:{search:'?pad=1'}})){
   const old=Object.getOwnPropertyDescriptor(globalThis,key)
   Object.defineProperty(globalThis,key,{configurable:true,value})
   t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key])
  }
  t.mock.timers.enable({apis:['setTimeout']})
  const controls=touchPad(()=>session)
  const event={pointerId:6,target:button,detail:1,button:0}
  const tap=()=>{
   pad.onpointerdown(event)
   pad.onpointerup(event)
   pad.onclick(event)
  }
  tap()
  assert.equal(s.pos,98)
  button.dataset.step='W'
  tap()
  for(let i=0;i<10;i++)session.tick(.05)
  assert.equal(s.pos,97)
  assert.equal(session.direction,null)
  let over=null
  document.elementFromPoint=()=>over
  pad.onpointerdown(event)
  t.mock.timers.tick(280)
  assert.equal(session.direction,'W')
  pad.onpointermove(event)
  assert.equal(session.direction,null)
  session.tick(.2)
  over=button
  button.dataset.step='E'
  pad.onpointermove(event)
  pad.onpointerup(event)
  session.tick(.2)
  assert.equal(s.pos,97)
  const room=s.room
  button.dataset.step='S'
  pad.onpointerdown(event)
  for(let i=0;i<32;i++){t.mock.timers.tick(50);session.tick(.05)}
  assert.notEqual(s.room,room)
  const at=s.pos
  controls.stop()
  for(let i=0;i<32;i++)session.tick(.05)
  assert.equal(s.pos,at)
 })
}

test('nearby action picks the faced object before a different adjacent one and never wraps rows',()=>{
 const session=new TownSession()
 session.canApproach=n=>[82,98,105].includes(n)
 session.turn(1)
 assert.equal(session.nearby(),98)
 session.turn(15)
 assert.equal(session.nearby(),82)
 session.state.pos=104
 session.turn(1)
 assert.equal(session.nearby(),undefined)
})
