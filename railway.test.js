import {Departure} from './departure.js'
import {projection} from './railway-photo.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {switched,clockState,clockRunning,running,railwayGoal} from './rail-story.js'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {exits} from './town-map.js'
import {hit,identify,drawPortrait} from './town-view.js'
import {previewComplete} from './wedding-cast.js'
import {checkTown} from './tools/town-fuzz.js'
import {stationWords,pairs} from './gramophone.js'
import {drawWord} from './town-art.js'
import {createCanvas} from '@napi-rs/canvas'
import {splits,join} from './engine.js'

function setup(name='station'){
 const s=checkpoint(name),events=[]
 const game=new TownSession(s,e=>events.push(e))
 function tap(x,y,word){
  if(word)game.select(held(word))
  game.target(hit(s,x,y))
  for(let i=0;i<80&&game.path;i++)game.tick(.12)
  assert.ok(!game.path&&!game.pending)
  checkTown(s)
  return events.at(-1)?.result
 }
 function held(word){
  const item=s.world.held(word)
  assert.ok(item,word+' missing from '+s.bag)
  return item.id
 }
 function go(to){
  const west=['allotment','station','works','cinema']
  tap(west.indexOf(to)>west.indexOf(s.room)?472:6,176)
  assert.equal(s.room,to)
 }
 function leave(){
  const reply=tap(144,176)
  assert.equal(reply.offer.label,'Depart')
  assert.equal(reply.offer.decline,'Stay')
  assert.equal(s.room,'works')
  assert.equal(game.acceptOffer(),true)
  checkTown(s)
  return events.at(-1).result
 }
 return {s,game,tap,go,leave,events,play:w=>tap(336,90,w)}
}

test('the signal clock drives departure and its spring can be recovered',()=>{
 const {s,tap,go,play,game,leave}=setup()
 assert.doesNotMatch(railwayGoal(s),/train/)
 assert.equal(tap(112,144).id,'kit')
 assert.match(railwayGoal(s),/Pip/)
 go('works')
 const blocked=tap(144,176)
 assert.equal(blocked.offer,undefined)
 assert.match(blocked.lines.join(' '),/station clock.*dead end/)
 assert.ok(!running(s))
 go('station')
 go('allotment')
 tap(368,208)
 game.separate(s.world.held('SPRING ONION').id)
 tap(112,208)
 game.separate(s.world.held('EGGPLANTS').id)
 go('station')
 tap(240,312);tap(8,176);tap(80,93);tap(240,144)
 play('PLANTS')
 tap(472,176);tap(472,176);tap(336,144,'PANTS')
 tap(8,176);tap(8,176);tap(80,93,'NOTE')
 game.separate(s.world.held('TROUSER PRESS').id)
 tap(472,176);tap(472,176)
 tap(336,144,'TROUSER')
 tap(8,176);tap(8,176)
 play('CLOAK')
 tap(272,84)
 game.combine(s.world.held('CLOCK').id,s.world.held('SPRING').id)
 tap(470,176)
 tap(240,6)
 tap(368,99,'CLOCK SPRING')
 assert.ok(clockRunning(s))
 assert.ok(!running(s))
 tap(368,99)
 assert.ok(!clockRunning(s))
 tap(368,40,'CLOCK SPRING')
 go('works')
 const diverted=tap(144,176)
 assert.equal(diverted.offer,undefined)
 assert.match(diverted.lines.join(' '),/dead end/)
 assert.doesNotMatch(diverted.lines.join(' '),/station clock/)
 tap(240,308)
 assert.equal(s.room,'freight')
 assert.equal(tap(112,108).motion,'jam')
 assert.equal(tap(112,108,'PRESS'),false)
 assert.ok(!switched(s))
 tap(368,104,'PRESS')
 assert.equal(tap(368,104,'OLIVE').motion,'press')
 const objection=tap(112,108,'OLIVE OIL')
 assert.equal(objection.id,'tess')
 assert.match(objection.lines[0],/salad dressing/)
 assert.ok(!running(s))
 game.separate(s.world.held('OLIVE OIL').id)
 assert.equal(tap(112,108,'OIL').motion,'oil')
 assert.ok(!running(s)&&!switched(s))
 assert.equal(tap(112,108).motion,'throw')
 assert.equal(s.objects.freight[s.sites.freight.crate],'PRESS')
 assert.ok(switched(s))
 assert.ok(running(s))
 tap(240,8)
 assert.equal(s.room,'works')
 const before=s.world.all()
 assert.equal(leave().sequence,'departure')
 assert.deepEqual(s.world.all(),before)
 assert.equal(s.room,'works')
 assert.ok(!previewComplete(s))
 assert.ok(running(s))
 checkTown(s)
})

test('a coil fits and recoils without powering the clock, even with clear tracks',()=>{
 const {s,game,tap,go,events}=setup('loop')
 go('station')
 tap(368,99)
 game.separate(s.world.held('CLOCK SPRING').id)
 const spring=s.world.held('SPRING')
 assert.equal(clockState(s),'empty')
 assert.equal(tap(368,40,'SPRING').motion,'recoil')
 assert.equal(events.at(-1).effect,'boing')
 assert.equal(clockState(s),'stalled')
 assert.equal(s.world.held('SPRING'),undefined)
 assert.ok(switched(s)&&!clockRunning(s)&&!running(s))
 go('works')
 const reply=tap(144,176)
 assert.equal(reply.offer,undefined)
 assert.match(reply.lines.join(' '),/spring fits.*won’t turn the gears.*made for a clock/)
 assert.doesNotMatch(reply.lines.join(' '),/dead end|clock spring/i)
 go('station')
 assert.equal(clockState(s),'stalled')
 tap(368,99)
 assert.equal(s.world.held('SPRING').id,spring.id)
 game.combine(s.world.held('CLOCK').id,spring.id)
 tap(368,99,'CLOCK SPRING')
 assert.ok(running(s))
})

test('the conductor rechecks the clock after a trip with the switch still aligned',()=>{
 const {tap,go,s}=setup('loop')
 go('station')
 tap(368,99)
 assert.ok(switched(s)&&!clockRunning(s))
 go('works')
 const reply=tap(144,176)
 assert.equal(reply.offer,undefined)
 assert.match(reply.lines.join(' '),/station clock/)
 assert.doesNotMatch(reply.lines.join(' '),/dead end/)
})

test('the open east passage leads straight to the conductor without using any words',()=>{
 for(const method of ['click','keyboard','exit']){
  const {s,tap,game}=setup()
  if(method==='click')tap(471,177)
  if(method==='keyboard'){
   tap(400,176)
   game.move('E')
  }
  if(method==='exit')game.exit('E')
  for(let i=0;i<60&&s.room==='station';i++)game.tick(.12)
  game.move(null)
  assert.equal(s.room,'works')
  assert.deepEqual(s.bag,[])
  assert.match(tap(144,176).lines.join(' '),/station clock.*dead end/)
  tap(52,70)
  assert.equal(s.room,'diner')
 }
})

test('all railway words have art and each transformation can be reversed',()=>{
 const c=createCanvas(32,32).getContext('2d')
 for(const w of stationWords){
  assert.ok(drawWord(c,w,1),w)
  for(const parts of splits(w))assert.equal(join(...parts),w)
 }
 assert.equal(new Set(pairs.flat()).size,pairs.length*2)
})

test('dragging the traded cloak through the machine adds the clock to the journal',async()=>{
 const {journal}=await import('./town-journal.js')
 const {sites}=await import('./town-map.js')
 const {s,game,tap}=setup('cloak')
 const book=journal(null)
 book.observe(s)
 const before=book.read().words
 assert.ok(before.includes('CLOAK'))
 tap(176,208,'CLOAK')
 game.carry(hit(s,176,208),sites.venice.gramophone)
 for(let i=0;i<80&&game.path;i++)game.tick(.12)
 book.observe(s)
 assert.deepEqual(book.read().words.filter(w=>!before.includes(w)),['CLOCK'])
})

test('the first screening and the first departure follow the same reel',()=>{
 for(const sea of [false,true]){
  const {s,tap,go,leave}=setup('colour')
  go('cinema')
  if(sea)tap(225,164,'DYE')
  assert.equal(projection(s).reel,sea?'sea':'station')
  go('works')
  const journey=leave(),{route}=journey
  assert.equal(route,sea?'sea':'loop')
  assert.deepEqual(journey.screen,{reel:sea?'sea':'station',subject:'lighthouse'})
  assert.equal(new Departure(journey).beat.shot,'leave')
 }
})

test('the cinema has only the return exit to the shed',()=>{
 const {s,game,go}=setup('cinema')
 game.exit('E')
 for(let i=0;i<80&&game.path;i++)game.tick(.12)
 assert.equal(s.room,'cinema')
 go('works')
})

test('the lighthouse slide keeps its colour when removed and reinstalled',()=>{
 const {s,tap,go}=setup('colour')
 go('cinema')
 assert.deepEqual(projection(s),{reel:'station',subject:'lighthouse'})
 tap(240,70)
 assert.deepEqual(projection(s),{reel:'station'})
 assert.equal(s.world.held('SLIDE').subject,'monochrome')
 tap(240,70,'SLIDE')
 assert.deepEqual(projection(s),{reel:'station',subject:'lighthouse'})
 tap(240,70,'DYE')
 assert.ok(!s.world.held('DYE'))
 assert.deepEqual(projection(s),{reel:'sea',subject:'lighthouse'})
 tap(240,198)
 assert.deepEqual(projection(s),{reel:'station'})
 tap(240,198,'SLIDE')
 assert.deepEqual(projection(s),{reel:'sea',subject:'lighthouse'})
 assert.ok(!previewComplete(s))
})

test('the museum witness remembers the painting and town conversations do not invent a destination',()=>{
 const {s,tap}=setup('museum')
 const print=tap(122,70)
 assert.equal(print.id,'graves')
 assert.match(print.lines.join(' '),/Kit/)
 assert.match(tap(304,176).lines.join(' '),/frame/)
 assert.match(railwayGoal(s),/Pip/)
 tap(240,6)
 assert.equal(s.room,'boulevard')
})

test('Kit waits on the platform after a loop and with Tess after returning from the pier',()=>{
 const {s,tap,go,leave,game}=setup('colour')
 assert.equal(leave().route,'loop')
 go('station')
 assert.equal(tap(112,144).id,'kit')
 go('works')
 tap(240,308)
 assert.equal(s.room,'freight')
 assert.equal(identify(s,s.sites.freight.kit),'')
 tap(240,8)
 go('cinema')
 tap(225,164,'DYE')
 go('works')
 assert.equal(leave().route,'sea')
 const returning=tap(80,176).offer
 assert.equal(returning.label,'Silver Junction')
 assert.equal(returning.decline,'Stay')
 assert.ok(game.acceptOffer())
 go('station')
 assert.equal(identify(s,s.sites.station.kit),'')
 go('works')
 tap(240,308)
 assert.equal(s.room,'freight')
 assert.equal(tap(144,208).id,'tess')
 const reply=tap(176,208)
 assert.equal(reply.id,'kit')
 assert.doesNotMatch(reply.lines.join(' '),/born in colour/)
})

test('the bartender and the trolley share a single wineglass',()=>{
 for(const direct of [false,true]){
  const {s,tap,game}=setup('hotel')
  const {drinks,bartender}=s.sites.veniceEast
  assert.equal(hit(s,144,240),drinks)
  for(const y of [170,181,194])assert.equal(hit(s,144,y),bartender)
  assert.equal(s.objects.veniceEast[drinks],'WINEGLASS')
  if(direct)tap(144,240)
  assert.equal(tap(144,194).id,'bartender')
  assert.equal(s.objects.veniceEast[drinks],undefined)
  assert.deepEqual(s.bag,['WINEGLASS'])
  game.separate(s.world.held('WINEGLASS').id)
  tap(8,176);tap(470,176)
  assert.equal(tap(144,194).id,'bartender')
  assert.deepEqual([...s.bag].sort(),['GLASS','WINE'])
 }
})

test('a loop can lead to the pier and the ship, and swapping slides restores the sea projection',()=>{
 const {s,tap,game,leave,go}=setup('colour')
 assert.equal(leave().route,'loop')
 assert.equal(s.trips,1)
 assert.equal(leave().route,'repeat')
 go('station');tap(240,305);tap(470,176);tap(144,240)
 assert.ok(s.world.held('WINEGLASS')&&!s.world.held('PLATE'))
 tap(8,176);tap(240,8);go('works')
 tap(52,70);tap(368,100)
 game.separate(s.world.held('WINEGLASS').id)
 game.combine(s.world.held('GLASS').id,s.world.held('PLATE').id)
 game.resolve(game.outcomes.find(o=>o.word==='GLASS PLATE').key)
 tap(8,176)
 go('cinema')
 tap(225,164,'DYE')
 go('works')
 assert.equal(leave().route,'sea')
 assert.equal(s.room,'coast')
 assert.equal(tap(176,144).motion,'crank')
 assert.equal(tap(336,144).motion,'latch')
 tap(368,144,'GLASS PLATE')
 assert.equal(identify(s,s.sites.coast.back),'GLASS PLATE')
 assert.equal(tap(336,144).motion,'shutter')
 tap(176,144)
 assert.equal(tap(336,144).motion,'shutter')
 tap(368,144)
 assert.equal(s.world.held('SLIDE').subject,'rocks')
 tap(368,144,'SLIDE')
 assert.equal(tap(176,144).motion,'crank')
 assert.equal(tap(336,144).motion,'shutter')
 assert.equal(tap(336,144).motion,'shutter')
 tap(368,144)
 assert.equal(s.world.held('SLIDE').subject,'ship')
 const returning=tap(80,176).offer
 assert.equal(returning.label,'Silver Junction')
 assert.equal(returning.decline,'Stay')
 assert.ok(game.acceptOffer())
 go('cinema')
 tap(240,164,'SLIDE')
 assert.equal(projection(s).reel,'ship')
 assert.equal(s.world.held('SLIDE').subject,'lighthouse')
 tap(240,164,'SLIDE')
 assert.equal(projection(s).reel,'sea')
 tap(240,164,'SLIDE')
 assert.match(railwayGoal(s),/Pip/)
 go('works')
 assert.equal(leave().route,'ship')
 assert.ok(previewComplete(s))
 game.returnToPlatform()
 assert.ok(!previewComplete(s))
 checkTown(s)
})

test('the cab is an ordinary doorway whether the train can leave or not',()=>{
 for(const ready of [false,true]){
  const {s,tap,game}=setup(ready?'loop':'works')
  const trips=s.trips
  assert.equal(!!tap(144,176).offer,ready)
  game.declineOffer()
  assert.equal(game.acceptOffer(),false)
  assert.equal(s.room,'works')
  tap(52,70)
  assert.equal(s.room,'diner')
  assert.equal(s.trips,trips)
  assert.equal(s.departed??false,false)
  assert.deepEqual(exits(s.room).map(e=>e.to),['works'])
  tap(368,100)
  tap(8,176)
  assert.equal(s.room,'works')
  assert.ok(s.world.held('PLATE')&&!s.world.held('WINEGLASS'))
  assert.equal(!!tap(144,176,'PLATE').offer,ready)
  game.declineOffer()
  assert.equal(game.acceptOffer(),false)
 }
})

test('the engine always moves forward, including both sides of the cinema loop',async()=>{
 const {enterStation,leaveStation,reelPosition}=await import('./cinema-art.js')
 for(const fn of [enterStation,leaveStation]){
  for(let i=1;i<=60;i++)assert.ok(fn(i/60)>=fn((i-1)/60))
 }
 assert.ok(enterStation(0)<-342)
 assert.equal(enterStation(1),0)
 assert.equal(leaveStation(0),0)
 assert.ok(leaveStation(1)>480)
 let cuts=0
 for(let i=0;i<60;i++){
  const a=reelPosition(i),b=reelPosition((i+1)%60)
  if(b<a){assert.ok(a>480&&b< -342);cuts++}
 }
 assert.equal(cuts,1)
})

test('museum exhibits replay independently of the real railway and camera',async()=>{
 const {museum}=await import('./museum-art.js')
 const {s,tap}=setup('museum')
 const stock=s.world.all(),goal=railwayGoal(s)
 const frame=(kind,elapsed,reduce)=>{
  const c=createCanvas(480,320),ctx=c.getContext('2d')
  museum(ctx,1,kind,elapsed,reduce)
  return c.toBuffer('image/png')
 }
 const idle=frame(null,0,false)
 for(const [x,y,kind,age] of [[88,174,'model',3.5],[422,189,'cutaway',1],[360,46,'posters',2]]){
  assert.equal(tap(x,y).motion,kind)
  assert.notDeepEqual(frame(kind,age,false),idle)
  assert.notDeepEqual(frame(kind,age,true),idle)
  assert.equal(tap(x,y).motion,kind)
 }
 assert.deepEqual(s.world.all(),stock)
 assert.equal(railwayGoal(s),goal)
 assert.ok(!running(s)&&!switched(s))
 assert.equal(projection(s).reel,'station')
 assert.equal(tap(175,51).id,'graves')
 assert.match(railwayGoal(s),/Pip/)
})

test('the camera demonstration has optional narration from Graves and leaves the goal alone',()=>{
 const {s,tap}=setup('museum'),goal=railwayGoal(s)
 const reply=tap(422,189)
 assert.equal(reply.id,'graves')
 assert.equal(reply.motion,'cutaway')
 const detail=reply.lines.findIndex(line=>line.includes('glass plate'))
 assert.ok(detail>0&&detail<reply.lines.length-1)
 assert.equal(railwayGoal(s),goal)
})

test('the projectionist distinguishes grey and coloured views without changing the slide',()=>{
 for(const newFilm of [false,true]){
  const {s,tap,go}=setup('colour')
  go('cinema')
  if(newFilm)tap(266,177,'DYE')
  const before=projection(s)
  assert.equal(before.reel,newFilm?'sea':'station')
  const reply=tap(304,208)
  assert.equal(reply.id,'projectionist')
  assert.match(reply.lines.join(' '),newFilm?/picture’s in colour/i:/lantern show.*tunnel.*Lighthouse Pier.*full colour.*black and white/i)
  assert.doesNotMatch(reply.lines.join(' '),/Silver Junction|comes back|destination/i)
  assert.match(tap(304,208).lines.join(' '),/tunnel.*daylight/i)
  if(newFilm){
   tap(266,177)
   assert.deepEqual(projection(s),{reel:'station'})
   assert.match(tap(304,208).lines.join(' '),/no slide in the projector/)
   tap(266,177,'SLIDE')
  }
  assert.deepEqual(projection(s),before)
 }
})

test('hand tinting works in either order and preserves the plate through installation',()=>{
 for(const reverse of [false,true]){
  const {s,tap,go,game}=setup('colour')
  go('cinema')
  tap(266,177)
  const plate=s.world.held('SLIDE'),dye=s.world.held('DYE')
  assert.equal(plate.subject,'monochrome')
  game.combine(...(reverse?[plate.id,dye.id]:[dye.id,plate.id]))
  assert.equal(s.world.held('SLIDE').id,plate.id)
  assert.equal(s.world.held('SLIDE').subject,'lighthouse')
  assert.equal(s.world.held('DYE'),undefined)
  tap(266,177,'SLIDE')
  assert.equal(projection(s).reel,'sea')
  tap(266,177)
  assert.equal(s.world.held('SLIDE').id,plate.id)
 }
})

test('dialogue portraits use the same exposure as the people on the platform',()=>{
 const c=createCanvas(32,32).getContext('2d')
 for(const [room,id,colour] of [
  ['station','kit',false],['station','groom',true],['station','mate',true],
  ['cinema','projectionist',false],['freight','kit',false],['inn','keeper',true]
 ]){
  drawPortrait(c,{room},id,1)
  const pixels=c.getImageData(5,5,22,22).data
  assert.ok(pixels.some((v,i)=>i%4===0&&v>125),id)
  assert.equal(pixels.some((v,i)=>i%4<2&&v!==pixels[i+1]),colour,id)
 }
})

test('buffet car conversation leaves the meal and route alone',()=>{
 const {s,tap}=setup('diner')
 const before=s.world.all()
 const reply=tap(112,139)
 assert.equal(reply.id,'chef')
 assert.match(reply.lines.join(' '),/freshly pressed olive oil/)
 assert.equal(reply.offer,undefined)
 assert.deepEqual(s.world.all(),before)
 tap(240,99)
 assert.deepEqual(s.bag,[])
 tap(368,100)
 tap(8,176)
 assert.equal(s.room,'works')
 assert.ok(s.world.held('PLATE'))
})

test('blank glass shows white during the loop and the original slide can be restored',()=>{
 const {s,tap,go,leave,game}=setup('loop')
 const source=s.world.all().filter(i=>['PLATE','WINEGLASS'].includes(i.word))
 assert.ok(s.world.apply(source.map(i=>[i,'pack'])))
 game.separate(s.world.held('WINEGLASS').id)
 game.combine(s.world.held('GLASS').id,s.world.held('PLATE').id)
 game.resolve(game.outcomes.find(o=>o.word==='GLASS PLATE').key)
 go('cinema')
 const plate=s.world.held('GLASS PLATE')
 const reply=tap(266,177,plate.word)
 assert.equal(reply.id,'projectionist')
 assert.deepEqual(tap(304,208).lines,reply.lines)
 go('works')
 const ride=leave()
 assert.equal(ride.route,'repeat')
 assert.ok(ride.screen.blank)
 go('cinema')
 tap(266,177)
 assert.equal(s.world.held(plate.word).id,plate.id)
 assert.deepEqual(projection(s),{reel:'station'})
 tap(266,177,'SLIDE')
 assert.equal(projection(s).subject,'lighthouse')
})
