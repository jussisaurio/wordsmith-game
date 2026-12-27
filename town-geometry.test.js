import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {at,sites,furniture,sources,floor,canPlace,route,exits} from './town-map.js'
import {draw,hit,anchor,center} from './town-view.js'
import {start,travel,interact,tile,worldOutcomes,canPreviewPlacement} from './town-engine.js'
import {TownSession} from './town-interactions.js'
import {createCatalog} from './town-catalog.js'
import {pack,square,inside,towing} from './town-world.js'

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

function scenePixels(t,s){
 const old=globalThis.OffscreenCanvas
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{if(old)globalThis.OffscreenCanvas=old;else delete globalThis.OffscreenCanvas})
 const c=createCanvas(480,320).getContext('2d')
 c.imageSmoothingEnabled=false
 return (view={},x=0,y=0,w=480,h=320)=>{
  draw(c,s,1,{from:s.pos,last:0,...view})
  return c.getImageData(x,y,w,h).data
 }
}

test('a bowl behind a parked cake cart remains reachable beside the tiers',t=>{
 const n=at(5,5),above=n-15
 const s=start(undefined,{mill:{[n]:'WHEELBARROW'}}),pixels=scenePixels(t,s)
 const cart=s.world.at(square('mill',n))
 assert.ok(s.world.apply([['CAKE',inside(cart)]]))
 const [x,y]=center(n)
 const crop=()=>pixels({},x-16,y-48,32,32)
 const before=crop()
 assert.ok(s.world.apply([['BOWL',square('mill',above)]]))
 const after=crop()
 let visible=0,reachable=0
 for(let i=0;i<32*32;i++){
  if(before.subarray(4*i,4*i+4).every((v,k)=>v===after[4*i+k]))continue
  visible++
  if(hit(s,x-16+i%32,y-48+(i>>5))===above)reachable++
 }
 assert.ok(reachable>visible*.9)
 for(const dy of [-43,-38,-30,-22,0])assert.equal(hit(s,x,y+dy),n)
 for(const dx of [-15,15])assert.equal(hit(s,x+dx,y-38),above)
 const game=new TownSession(s)
 game.target(hit(s,161,138))
 for(let i=0;i<60&&game.path;i++)game.tick(.13)
 assert.ok(s.world.held('BOWL'))
 assert.equal(s.world.child(cart).word,'CAKE')
})

test('drag previews follow empty placement surfaces without moving the item',t=>{
 const s=start(),pixels=scenePixels(t,s)
 travel(s,'island',at(5,6))
 assert.ok(s.world.apply([['ROCK',pack]]))
 const rock=s.world.held('ROCK'),{table,freight,boat}=sites.island
 const preview=(hover,expected)=>{
  const before=s.world.snapshot()
  const view={hover,mode:'place',itemId:rock.id}
  const base=pixels(view),ghost=pixels({...view,word:rock.word})
  assert.equal(ghost.some((v,i)=>v!==base[i]),expected,'preview at '+hover)
  assert.deepEqual(s.world.snapshot(),before)
 }
 preview(table,true)
 preview(freight,true)
 preview(boat,false)
 assert.notEqual(interact(s,table,'place',rock.id),false)
 preview(table,false)
 preview(at(6,6),true)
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

test('dragging a barrier previews the square occupied after walking to pick it up',()=>{
 for(const dest of [95,97]){
  const s=start(undefined,{mill:{94:'BARBED'}}),g=new TownSession(s)
  const preview=canPreviewPlacement(s,dest,g.sourceId(94))
  assert.equal(preview,dest===97)
  assert.equal(s.pos,97)
  g.carry(94,dest)
  for(let i=0;i<60&&g.path;i++)g.tick(.13)
  assert.equal(tile(s,dest)==='BARBED',preview)
 }
})

test('the cart stays on deck at either crew member and both landings',t=>{
 const s=start(undefined,{}),g=new TownSession(s)
 s.awake=true
 assert.ok(s.world.apply([['WHEELBARROW',towing]]))
 assert.ok(s.world.apply([['CAKE',inside(s.towed)]]))
 const c=createCanvas(480,320).getContext('2d')
 const old=globalThis.OffscreenCanvas
 globalThis.OffscreenCanvas=createCanvas
 t.after(()=>{if(old)globalThis.OffscreenCanvas=old;else delete globalThis.OffscreenCanvas})
 for(const [room,left,approach] of [['quay',352,11],['island',0,3]]){
  travel(s,room,at(approach,5))
  for(const name of ['skipper','mate','boat']){
   g.target(sites[room][name])
   for(let i=0;i<60&&g.path;i++)g.tick(.13)
   const view={from:s.pos,last:0}
   draw(c,s,1,view)
   const {id,x,y}=view.carriedSprite
   assert.equal(id,s.towed.id)
   assert.ok(x>=left+28&&x<=left+100)
   assert.ok(y>=160&&y<=186)
  }
 }
})

test('the tower and lighthouse move with their respective shores on both crossings',t=>{
 const s=start(),pixels=scenePixels(t,s)
 for(const east of [true,false]){
  const voyage=u=>({voyage:{time:1-2.1*(east?u:1-u),east}})
  travel(s,east?'island':'quay',at(east?3:11,5))
  for(const [u,x] of [[.1,378],[.9,24]]){
   const delta=Math.round(800*u*u*(3-2*u))-(u>.5?800:0)
   const crop=(p,left)=>pixels(voyage(p),left-2,19,4,17)
   const before=crop(Math.round(u),x)
   const after=crop(u,x-delta)
   assert.ok(new Set(before).size>6)
   // Canvas glow blending can round differently after translation.
   assert.ok(after.every((v,i)=>Math.abs(v-before[i])<=2))
  }
 }
})
