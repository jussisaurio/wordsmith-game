import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {Departure,drawDeparture} from './departure.js'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'

test('returnToPlatform clears the departure flag on a ship checkpoint',()=>{
 const s=checkpoint('ship')
 assert.ok(s.departed)
 new TownSession(s).returnToPlatform()
 assert.equal(s.room,'works')
 assert.equal(s.departed,false)
})

test('the public crossing ends at the tower even when skipped',()=>{
 for(const skip of [true,false]){
  const film=new Departure()
  if(skip)film.skip()
  else while(film.beat&&!film.beat.card)film.next()
  assert.ok(film.beat.card)
  assert.equal(film.tick(300),false)
  film.next()
  assert.equal(film.beat,undefined)
 }
})

function canvas(t){
 const old=globalThis.OffscreenCanvas
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{if(old)globalThis.OffscreenCanvas=old;else delete globalThis.OffscreenCanvas})
 return createCanvas(480,320).getContext('2d')
}

function hasColour(c,x,y,width,height){
 const pixels=c.getImageData(x,y,width,height).data
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i]!==pixels[i+1]||pixels[i]!==pixels[i+2])return true
 }
 return false
}

test('the ship passes the intact clock tower on the way to Venice',t=>{
 const c=canvas(t)
 for(const reduce of [false,true]){
  const film=new Departure({venice:true})
  for(const shot of ['leave','tunnel','sea','deck','crossing' ,'tower']){
   assert.equal(film.beat.shot,shot)
   drawDeparture(c,film,1,reduce)
   if(shot==='tower'){
    // The brass finial above the copper spire is missing in the present day.
    const [red,green,blue]=c.getImageData(366,20,1,1).data
    assert.ok(red>green&&green>blue&&red<150,'brass still visible under storm clouds')
   }
   film.next()
  }
  assert.equal(film.beat,undefined)
 }
})

test('skipping the journey hands control to the next chapter',()=>{
 const film=new Departure({venice:true})
 film.skip()
 assert.equal(film.beat,undefined)
 const ordinary=new Departure({route:'loop'})
 ordinary.skip()
 assert.equal(ordinary.beat,undefined)
})

test('the same lighthouse appears grey on a loop and in colour on a crossing',t=>{
 const c=canvas(t)
 const views=[]
 for(const [route,reel,subject] of [['loop','station'],['repeat','station','lighthouse'],['sea','sea','lighthouse']]){
  const film=new Departure({route,screen:{reel,subject}})
  drawDeparture(c,film,1,false)
  assert.ok(hasColour(c,36,65,32,32))
  assert.ok(!hasColour(c,80,0,400,320))
  film.next()
  if(film.beat.shot==='night')film.next()
  drawDeparture(c,film,1,false)
  views.push(c.getImageData(181,46,118,82).data)
  assert.equal(hasColour(c,181,46,118,82),route==='sea')
  assert.ok(!hasColour(c,0,0,170,130))
  for(const x of [32,190,348])assert.ok(hasColour(c,x,132,100,100))
  if(route==='sea'){
   film.next()
   drawDeparture(c,film,1,false)
   assert.ok(hasColour(c,23,21,118,100))
   assert.ok(!hasColour(c,0,265,480,55))
  }
 }
 assert.notDeepEqual(views[0],views[1])
})

test('only round trips and the ride home show the station arrival',()=>{
 for(const route of ['loop','repeat','home','sea','rocks','ship']){
  const shots=new Departure({route}).beats.map(b=>b.shot)
  assert.equal(shots.includes('return'),['loop','repeat','home'].includes(route),route)
 }
})

test('every outbound journey shows its projected destination before arrival',t=>{
 const old=globalThis.OffscreenCanvas
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{if(old)globalThis.OffscreenCanvas=old;else delete globalThis.OffscreenCanvas})
 const screens=new Set()
 for(const route of ['loop','sea','rocks','ship']){
  const screen={reel:route==='loop'?'station':route,subject:route==='loop'?undefined:route==='sea'?'lighthouse':route}
  const film=new Departure({route,pier:{beam:'rocks'},screen})
  const c=createCanvas(480,320).getContext('2d')
  film.next()
  if(film.beat.shot==='night')film.next()
  assert.equal(film.beat.shot,'tunnel')
  drawDeparture(c,film,1,false)
  screens.add(c.canvas.toBuffer('image/png').toString('base64'))
  if(route==='ship'){
   film.next()
   assert.equal(film.beat.shot,'sea')
   film.next()
   assert.equal(film.beat.shot,'deck')
   drawDeparture(c,film,1,false)
   film.next()
   assert.equal(film.beat.shot,'crossing')
   for(const reduce of [false,true])drawDeparture(c,film,1,reduce)
  }
 }
 assert.equal(screens.size,4)
})

test('the moving photograph draws the player into the station',async t=>{
 const {Exposure}=await import('./wedding.js')
 const {drawExposure}=await import('./exposure-scene.js')
 const old=globalThis.OffscreenCanvas
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{if(old)globalThis.OffscreenCanvas=old;else delete globalThis.OffscreenCanvas})
 for(const reduce of [false,true]){
  const film=new Exposure(undefined,false,67),state=checkpoint('station')
  const c=createCanvas(480,320).getContext('2d')
  const seen=new Set()
  while(film.beat){
   seen.add(film.beat.shot)
   for(const f of [.15,.88]){
    film.time=f*film.beat.duration
    drawExposure(c,film,1,reduce,state)
    if(film.beat.shot==='arrive'){
     const grey=c.getImageData(0,0,480,112).data
     assert.ok(grey.every((v,i)=>i%4>1||v===grey[i+1]))
     const crew=c.getImageData(153,115,48,75).data
     assert.ok(crew.some((v,i)=>i%4===0&&v>crew[i+1]+35))
    }
    assert.equal(c.getTransform().a,1)
   }
   film.next()
  }
  assert.deepEqual([...seen],['inspect','moving','tunnel','arrive'])
 }
})

test('the first mate calls out the return even without Kit or a slide',()=>{
 for(const family of [false,true])for(const subject of [undefined,'lighthouse']){
  const make=route=>new Departure({route,family,screen:{reel:'station',subject}}).beats
  const trip=make('loop'),arrival=trip.findIndex(b=>b.shot==='return')
  const reaction=trip[arrival+1]
  assert.equal(reaction.id,'mate')
  assert.match(reaction.line,/What the hell.*back at Silver Junction.*left this platform/)
  assert.equal(trip[arrival+2]?.id,family?'kit':undefined)
  const repeat=make('repeat').at(-1)
  assert.match(repeat.line,/Back at Silver Junction/)
  assert.ok(repeat.duration<reaction.duration)
 }
})

test('Kit rides with his father the conductor until the first visit to the pier',t=>{
 const c=canvas(t)
 for(const route of ['loop','repeat','sea']){
  const firstLook={id:'porter',line:'BLOODY HELL!'}
  const film=new Departure({route,family:true,firstLook,pier:{beam:'rocks'},screen:{reel:route==='sea'?'sea':'station',subject:'lighthouse'}})
  assert.ok(film.beats.find(b=>b.shot==='tunnel').family)
  const ticketLines=film.beats.filter(b=>b.shot==='tickets')
  if(route==='sea'){
   const lines=film.beats.map(b=>b.line).filter(Boolean)
   assert.match(lines[1],/punch/)
   assert.match(lines[2],/Adult, Dad/)
   assert.equal(lines[3],firstLook.line)
   assert.match(lines[4],/Lighthouse Pier/)
   assert.deepEqual(ticketLines.map(b=>b.id),['porter','kit','porter','kit','porter','kit'])
   assert.match(ticketLines.map(b=>b.line).join(' '),/Dad.*last station.*Mum.*Aunt Tess/)
  }else assert.equal(film.beats.some(b=>b.id==='kit'),route==='loop')
  while(film.beat){
   for(const reduce of [false,true]){
    drawDeparture(c,film,1,reduce)
    if(film.beat.shot==='tickets'){
     assert.equal(hasColour(c,0,130,480,180),false)
     assert.equal(hasColour(c,181,46,118,75),ticketLines.indexOf(film.beat)>=2)
    }
   }
   film.next()
  }
 }
})
