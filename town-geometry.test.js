import test from 'node:test'
import assert from 'node:assert/strict'
import {at,sites,furniture,sources,floor,canPlace,route,exits} from './town-map.js'
import {hit,anchor,center} from './town-view.js'
import {start,travel,interact,tile,worldOutcomes} from './town-engine.js'
import {TownSession} from './town-interactions.js'
import {createCatalog} from './town-catalog.js'
import {pack,square,inside} from './town-world.js'

test('all floor centers, prop bases and fixture anchors map back to their own targets',()=>{
 const s=start()
 s.awake=true
 for(const room of Object.keys(sites)){
  const from=exits(room)[0]?.approach??at(7,7)
  travel(s,room,from)
  for(let n=0;n<150;n++){
   if(!floor(room,n)&&!canPlace(room,n))continue
   assert.equal(hit(s,...center(n)),n,room+' surface '+n)
   assert.ok(route(room,from,n,Number(!floor(room,n))))
  }
  for(const n of [...Object.values(sites[room]),...Object.keys(sources[room]).map(Number)]){
   assert.equal(hit(s,...anchor(room,n)),n,room+' anchor '+n)
  }
 }
})

test('the entire projector blocks floor drops and the aisle still connects both exits',()=>{
 const s=start()
 travel(s,'cinema',at(1,5))
 for(const [x,y] of [[236,177],[211,181],[240,176],[208,176],[272,176],[212,164]]){
  assert.equal(hit(s,x,y),sites.cinema.projector)
  assert.equal(canPlace('cinema',at(x>>5,y>>5)),false)
 }
 assert.ok(route('cinema',s.pos,at(13,5)))
})

test('the laundry is reached around the end of the partition',()=>{
 const path=route('venice',at(5,4),sites.venice.valet,1)
 assert.ok(path.includes(at(4,6)))
 assert.equal(floor('venice',at(4,5)),false)
 assert.equal(canPlace('venice',at(4,5)),false)
})

test('the wall photos are clickable only at the frames, not on the furnishings below',()=>{
 const s=start()
 for(const [room,name,x,y] of [['venice','nellPhoto',208,110],['veniceEast','nedPhoto',304,110]]){
  travel(s,room,at(7,5))
  const n=sites[room][name]
  assert.equal(hit(s,...anchor(room,n)),n)
  assert.equal(hit(s,x,y),-1)
 }
})

test('only taps cross exits, even when the dragged item matches the selection',()=>{
 for(const {n,to} of exits('station'))for(const selected of [true,false]){
  const s=start(),g=new TownSession(s)
  travel(s,'station',at(7,5))
  assert.ok(s.world.apply([['WINEGLASS',pack]]))
  const id=s.world.held('WINEGLASS').id
  if(selected)g.select(id)
  g.target(n,'',id)
  for(let i=0;i<60&&g.path;i++)g.tick(.13)
  assert.equal(s.room,'station')
  assert.ok(s.world.held(id))
  g.select(id)
  g.target(n)
  for(let i=0;i<60&&g.path;i++)g.tick(.13)
  assert.equal(s.room,to)
 }
})

test('the station bench stays solid beside the cleared platform',()=>{
 for(const x of [2,3]){
  assert.ok(!floor('station',at(x,8))&&!canPlace('station',at(x,8)))
 }
 assert.ok(floor('station',at(4,8)))
})

test('fixed furniture stays solid when the item on top is moved',()=>{
 for(const [room,props] of Object.entries(furniture))for(const n of Object.values(props)){
  const s=start()
  travel(s,room,exits(room)[0].approach)
  const word=tile(s,n)
  if(word)interact(s,n,'take')
  assert.equal(tile(s,n),undefined)
  assert.ok(!floor(room,n)&&canPlace(room,n))
  assert.ok(route(room,s.pos,n,1))
  assert.equal(route(room,s.pos,n),null)
  if(word){
   interact(s,n,'place',word)
   assert.equal(tile(s,n),word)
  }
 }
})

test('all three bakery worktop cells accept a loose item when empty',()=>{
 const s=start()
 travel(s,'bakery',at(4,4))
 interact(s,sites.bakery.counter,'take')
 s.world.apply([['ROCK',pack]])
 for(let x=3;x<=5;x++){
  const n=at(x,3)
  assert.ok(!floor(s.room,n)&&canPlace(s.room,n))
  assert.ok(worldOutcomes(s,n,'ROCK').some(o=>o.verb==='Place'))
  interact(s,n,'place','ROCK')
  assert.equal(tile(s,n),'ROCK')
  interact(s,n,'take')
 }
})

test('the ferry crew can be addressed at both docks without starting a crossing',()=>{
 const s=start(),replies=[]
 s.awake=true
 const game=new TownSession(s,e=>{if(e.type==='result')replies.push(e.result)})
 function click(x,y){
  game.target(hit(s,x,y))
  for(let i=0;i<60&&game.path;i++)game.tick(.13)
  assert.equal(game.path,null)
 }
 travel(s,'quay',at(9,5))
 for(const [room,x,to] of [['quay',400,'island'],['island',48,'quay']]){
  for(const [name,y] of [['skipper',108],['mate',200]]){
   for(const dx of [-16,0,16])for(const dy of [-16,0,12]){
    assert.equal(hit(s,x+dx,y+dy),sites[room][name])
   }
   click(x,y)
   assert.equal(s.room,room)
   assert.equal(replies.at(-1)?.id,name)
  }
  for(const [a,b] of [[x+16,176],[x+27,220],[x+25,108]]){
   click(a,b)
   assert.equal(s.room,room)
  }
  assert.equal(s.pos,sites[room].boat)
  click(x,108)
  const {offer}=replies.at(-1)
  assert.equal(offer.decline,'Stay')
  assert.equal(s.room,room)
  game.exit(offer.direction)
  for(let i=0;i<60&&game.path;i++)game.tick(.13)
  assert.equal(s.room,to)
 }
})

test('custom cart and cargo definitions govern the clickable silhouette',()=>{
 const s=start(createCatalog({WAGON:{capacity:4,tags:['cart']},PIANO:{portable:false,size:4}}),{mill:{[at(5,6)]:'WAGON'}})
 const wagon=s.world.at(square('mill',at(5,6)))
 assert.ok(s.world.apply([['PIANO',inside(wagon)]]))
 const [x,y]=center(at(5,6))
 assert.equal(hit(s,x,y-37),at(5,6),'center of the parked load')
 assert.equal(hit(s,x+9,y-37),at(5,6),'top of the parked load')
})

test('foreground cargo and products take precedence over scenery behind them',()=>{
 const {output,oven}=sites.bakery
 const s=start(undefined,{bakery:{[output]:'CAKE'}})
 travel(s,'bakery',at(7,6))
 assert.equal(hit(s,323,93),output)
 assert.equal(hit(s,...anchor('bakery',oven)),oven)
 assert.ok(s.world.apply([[s.world.at(square('bakery',output)),null]]))
 assert.equal(hit(s,323,93),oven)
})

test('every open path crosses from the outer edge, threshold or last outward step',()=>{
 const delta={N:-15,S:15,E:1,W:-1}
 for(const room of Object.keys(sites))for(const gate of exits(room)){
  if(gate.fixture)continue
  const step=delta[gate.d]
  const taps=[]
  for(let n=gate.n;n!==gate.approach-step;n-=step)taps.push(n)
  for(const tap of [...taps,null]){
   const s=start(),g=new TownSession(s)
   const startAt=gate.approach-step
   travel(s,room,startAt)
   assert.ok(floor(room,startAt))
   if(tap===null){
    g.move(gate.d)
    g.tick(.13)
    g.move(null)
   }else g.target(hit(s,...center(tap)))
   for(let i=0;i<20;i++)g.tick(.13)
   assert.equal(s.room,gate.to,room+' '+gate.d+' via '+tap)
   assert.equal(s.pos,gate.spawn)
  }
 }
})

test('walking near a passage does not trigger it, and walls stay closed',()=>{
 const s=start(),g=new TownSession(s)
 for(const n of [at(2,5),at(0,3),at(2,0)]){
  g.target(hit(s,...center(n)))
  for(let i=0;i<30;i++)g.tick(.13)
  assert.equal(s.room,'mill')
  assert.equal(s.pos,at(2,5))
 }
})
