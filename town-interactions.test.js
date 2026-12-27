import {matePose} from './town-process.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {TownSession} from './town-interactions.js'
import {inside,pack,square} from './town-world.js'
import {start,travel,interact,advance} from './town-engine.js'
import {at,sites} from './town-map.js'
import {identify} from './town-view.js'
import {createCatalog} from './town-catalog.js'

function visit(session,n,verb){
 session.target(n,verb)
 for(let i=0;i<60&&session.path;i++)session.tick(.12)
 assert.ok(!session.path)
}

test('tap operates an installed rotor, hold detaches the same item, and the miller reacts to the actual drive',()=>{
 const session=new TownSession(),s=session.state
 visit(session,at(3,5))
 assert.deepEqual(session.inventory[0].parts,['WHEEL','BARROW'])
 session.separate(session.inventory[0].id)
 const [wheel,pig]=session.inventory
 assert.equal(pig.load,null)
 session.select(wheel.id)
 visit(session,sites.mill.axle)
 assert.match(interact(s,sites.mill.miller).lines[0],/never run the mill/)
 visit(session,sites.mill.axle)
 assert.ok(s.mill.speed>0)
 assert.equal(s.drive,'WHEEL')
 assert.match(interact(s,sites.mill.miller).lines[0],/Lovely spin.*slack.*millstones/)
 travel(s,'bakery',at(6,4))
 const order=interact(s,sites.bakery.baker).lines
 travel(s,'mill',at(5,3))
 visit(session,sites.mill.axle,'take')
 assert.equal(s.drive,null)
 assert.doesNotMatch(interact(s,sites.mill.miller).lines[0],/belt|millstones/)
 travel(s,'bakery',at(6,4))
 assert.deepEqual(interact(s,sites.bakery.baker).lines,order)
 assert.ok(s.world.held(wheel.id))
 session.combine(wheel.id,pig.id)
 assert.deepEqual(s.bag,['WHEELBARROW'])
})

test('fixture roles preserve character dialogue even for unrelated gifts',()=>{
 const s=start()
 travel(s,'quay',85)
 s.awake=true
 assert.equal(interact(s,sites.quay.mate).id,'mate')
 travel(s,'island',67)
 s.world.apply([['FLOWER',pack]])
 assert.match(interact(s,sites.island.pip,'use','FLOWER').lines[0],/ear/)
 assert.ok(s.world.held('FLOWER'))
})

test('same-name vessels show the correct load on the ground and in the rack',()=>{
 const s=start(undefined,{island:{70:'CUP',71:'CUP'}})
 travel(s,'island',69)
 const [a,b]=s.world.all()
 assert.ok(s.world.apply([['TEA',inside(a)],['WATER',inside(b)]]))
 assert.equal(identify(s,70),'CUP holds TEA')
 assert.equal(identify(s,71),'CUP holds WATER')
 const session=new TownSession(s)
 visit(session,70)
 visit(session,71)
 assert.equal(s.world.held('CUP').id,a.id)
 assert.equal(identify(s,71),'CUP holds WATER')
 session.select(a.id)
 visit(session,70)
 visit(session,71)
 session.separate(b.id)
 assert.equal(s.world.child(a).word,'TEA')
 assert.ok(s.world.held('WATER'))
})

test('new cookware can mix and bake in place with no room-specific transfer',()=>{
 const {oven,output}=sites.bakery
 const s=start(createCatalog({'IRON POT':{capacity:2,tags:['bakeware']}}),{bakery:{[oven]:'IRON POT'}})
 travel(s,'bakery',oven+15)
 assert.ok(s.world.apply(['FIRE','WOOD','FLOUR','BUTTER'].map(w=>[w,pack])))
 for(const item of [...s.bag])interact(s,oven,'use',item)
 assert.equal(s.world.child(s.world.at(square('bakery',oven))).word,'BATTER')
 advance(s,4)
 assert.equal(s.world.at(square('bakery',output)).word,'CAKE')
})

test('showing Pip an item while towing the wedding cake does not deliver the cargo',()=>{
 const s=start(undefined,{island:{}})
 travel(s,'island',at(7,4))
 const {pip,table}=sites.island
 const cart=square('island',at(6,4))
 assert.ok(s.world.apply([['WHEELBARROW',cart],['FLOWER',pack]]))
 assert.ok(s.world.apply([['CAKE',inside(s.world.at(cart))]]))
 const session=new TownSession(s)
 visit(session,at(6,4))
 const load=s.world.child(s.towed)
 session.select(s.world.held('FLOWER').id)
 visit(session,pip)
 assert.equal(s.ending,null)
 assert.equal(s.world.child(s.towed),load)
 assert.ok(s.world.held('FLOWER'))
 visit(session,table)
 assert.equal(s.ending,'CAKE')
 assert.equal(s.world.at(square('island',table)).id,load.id)
})

test('new desserts cannot fulfill an order for a tiered cake by default',()=>{
 const s=start(createCatalog({TART:{tags:['dessert']}}),{island:{}})
 travel(s,'island',at(7,4))
 assert.ok(s.world.apply([['TART',pack]]))
 const session=new TownSession(s)
 const tart=s.world.held('TART')
 interact(s,sites.island.pip,'use',tart.id)
 assert.ok(s.world.held(tart.id))
 session.select(tart.id)
 visit(session,sites.island.table)
 assert.equal(s.world.at(square('island',sites.island.table))?.id,tart.id)
 assert.equal(s.ending,null)
 visit(session,sites.island.table)
 assert.ok(s.world.held(tart.id))
})

test('dragging a world item onto a rack word joins the intended instances',()=>{
 const s=start(undefined,{mill:{[at(5,5)]:'WHEEL'}})
 assert.ok(s.world.apply([['FLY',pack]]))
 const session=new TownSession(s)
 session.collectInto(at(5,5),s.world.held('FLY').id)
 for(let i=0;i<30;i++)session.tick(.12)
 assert.deepEqual(s.bag,['FLYWHEEL'])
 assert.equal(s.world.at(square('mill',at(5,5))),undefined)
})

test('the baker recognizes carried batter and accepts her own bowl',()=>{
 const s=start()
 travel(s,'bakery',at(5,4))
 const {baker,counter}=sites.bakery
 const bowl=s.world.at(square('bakery',counter))
 assert.ok(s.world.apply([['BUTTER',pack],['FLOUR',pack]]))
 for(const w of ['BUTTER','FLOUR'])interact(s,baker,'use',w)
 interact(s,counter,'take')
 assert.match(interact(s,baker).lines[0],/batter/)
 interact(s,baker,'use',bowl.id)
 assert.equal(s.world.at(bowl.at).id,bowl.id)
 assert.equal(s.world.child(bowl).word,'BATTER')
})

test('occupied kitchen containers never swallow an incompatible delivery',()=>{
 const s=start()
 travel(s,'bakery',at(5,4))
 const {baker,counter,dish}=sites.bakery
 const bowl=s.world.at(square('bakery',counter))
 assert.ok(s.world.apply([['WATER',inside(bowl)],['BUTTER',pack]]))
 interact(s,baker,'use','BUTTER')
 assert.equal(s.world.at(square('bakery',dish)).word,'BUTTER')
 assert.equal(s.world.child(bowl).word,'WATER')
})

test('a split firecracker supplies ignition and tapping the running oven never strips a part',()=>{
 const s=start(),session=new TownSession(s)
 travel(s,'quay',at(4,4))
 visit(session,at(4,3))
 visit(session,at(8,3))
 session.separate(s.world.held('FIRECRACKER').id)
 assert.ok(s.world.held('CRACKER'))
 travel(s,'bakery',at(11,3))
 for(const w of ['WOOD','FIRE']){
  session.select(s.world.held(w).id)
  visit(session,sites.bakery.oven)
 }
 assert.equal(s.heat,true)
 visit(session,sites.bakery.oven)
 assert.equal(s.heat,true)
 visit(session,sites.bakery.oven,'take')
 assert.equal(s.heat,false)
 assert.ok(s.world.held('FIRE'))
})

for(const w of ['BED','BEDROCK','WATER BED','FLOWERBED']){
 test(w+' cannot replace the occupied bed or wake the first mate',()=>{
  const s=start(undefined,{}),g=new TownSession(s)
  travel(s,'inn',at(9,3))
  assert.ok(s.world.apply([[w,pack]]))
  const item=s.world.held(w)
  g.select(item.id)
  visit(g,sites.inn.bed)
  assert.ok(s.world.held(item.id))
  assert.ok(!s.world.at(square('inn',sites.inn.bed)))
  advance(s,10)
  assert.ok(!s.awake&&!s.journey)
 })
}

for(const initial of ['BUTTER','WATER',null]){
 test('automatic milling during dialogue with '+(initial||'no vessel')+' under the chute',()=>{
  const s=start(undefined,{mill:{[sites.mill.axle]:'WATERWHEEL'}})
  const session=new TownSession(s)
  const trough=square('mill',sites.mill.chute)
  if(initial){
   s.world.apply([['PAN',trough]])
   s.world.apply([[initial,inside(s.world.at(trough))]])
  }
  session.updateProcesses(2)
  assert.match(interact(s,sites.mill.miller).lines[0],/racket/)
  for(let i=0;i<300;i++)session.updateProcesses(1/60)
  assert.equal(s.milled,true)
  if(initial==='BUTTER'){
   assert.equal(s.world.child(s.world.at(trough)).word,'BATTER')
  }else{
   assert.match(identify(s,sites.mill.chute),/FLOUR/)
   visit(session,sites.mill.chute)
   assert.ok(s.world.held('FLOUR'))
   if(initial)assert.equal(s.world.child(s.world.at(trough)).word,initial)
  }
  assert.equal(s.bin.amount,0)
 })
}

test('the loaded cart stays in the rack, places intact, returns and separates with the same gestures',()=>{
 const s=start(undefined,{quay:{}})
 travel(s,'quay',at(5,5))
 assert.ok(s.world.apply([['WHEELBARROW',pack],['CAKE',square('quay',at(4,5))]]))
 const session=new TownSession(s)
 const id=session.inventory[0].id
 session.select(id)
 visit(session,at(4,5))
 assert.equal(session.inventory[0].id,id)
 assert.equal(session.inventory[0].load.material,'CAKE')
 const cake=s.world.child(s.towed)
 session.select(id)
 visit(session,at(6,5))
 assert.equal(s.cargo,null)
 assert.equal(session.inventory.length,0)
 visit(session,at(6,5))
 assert.equal(s.world.child(s.towed).id,cake.id)
 session.separate(id)
 assert.equal(session.inventory[0].load.amount,0)
 assert.equal(s.cargo,null)
 assert.ok(s.world.all().find(it=>it.id===cake.id).at.startsWith('tile:quay:'))
})

test('interaction effects follow resolved actions, including a refused combination and cancellation',()=>{
 const cues=[]
 const session=new TownSession(start(),event=>{if(event.effect)cues.push(event.effect)})
 session.target(at(3,5))
 session.cancel()
 assert.deepEqual(cues,[])
 visit(session,at(3,5))
 session.separate(session.inventory[0].id)
 const [wheel,pig]=session.inventory
 session.separate(wheel.id)
 session.select(wheel.id)
 session.select(pig.id)
 assert.deepEqual(cues,['take','split','reject','select','join'])
})

test('the first mate follows a scent, wakes once and reaches the ferry through town',()=>{
 const s=start(),sounds=[]
 const session=new TownSession(s,e=>sounds.push(e.effect))
 travel(s,'inn',at(10,3))
 assert.ok(s.world.apply([['HONEYFLOWER',pack]]))
 interact(s,at(8,2),'place','HONEYFLOWER')
 assert.equal(matePose(s).phase,'sniff')
 assert.equal(matePose(s).source,at(8,2))
 session.tick(1)
 assert.equal(s.awake,false)
 const rooms=new Set()
 for(let i=0;i<160;i++){
  const pose=matePose(s)
  rooms.add(pose.room)
  if(pose.phase==='aboard')break
  assert.ok(!s.crewReady)
  session.tick(.05)
 }
 assert.deepEqual([...rooms],['inn','square','bakery','quay'])
 assert.ok(s.crewReady)
 assert.equal(sounds.filter(x=>x==='wake').length,1)
 assert.equal(matePose(s).from,sites.quay.mate)
})

for(const method of ['walk','tap']){
 test('boarding by '+method+' needs crew and keeps the loaded cart',()=>{
  const s=start(undefined,{quay:{}})
  const session=new TownSession(s)
  travel(s,'quay',at(8,5))
  assert.ok(s.world.apply([['WHEELBARROW',pack],['CAKE',square('quay',at(8,4))]]))
  interact(s,at(8,4),'use','WHEELBARROW')
  const cart=s.towed,cake=s.world.child(cart)
  function board(){
   if(method==='walk')session.move('E')

   if(method==='tap')session.target(sites.quay.boat)
   for(let i=0;i<20;i++)session.tick(.13)
   assert.equal(s.room,'quay')
   session.exit('E')
   for(let i=0;i<20;i++)session.tick(.13)
   assert.equal(s.towed.id,cart.id)
   assert.equal(s.world.child(cart).id,cake.id)
  }
  board()
  assert.equal(s.room,'quay')
  s.awake=true
  board()
  assert.equal(s.room,'island')
 })
}

test('ambiguous inventory outcomes survive focus loss and match what gets made',()=>{
 for(const item of ['BUTTER','TEA','FLOWER']){
  for(const order of [[item,'CUP'],['CUP',item]]){
   for(const action of ['Join','Put in']){
    const s=start(undefined,{}),g=new TownSession(s)
    assert.ok(s.world.apply(order.map(w=>[w,pack])))
    const [a,b]=g.inventory
    g.select(a.id);g.select(b.id)
    assert.deepEqual(g.options,['Join','Put in'])
    const preview=g.outcomes.find(o=>o.key===action)
    g.pause()
    g.move(null)
    g.resolve(action)
    assert.equal(g.inventory.length,1)
    const result=g.inventory[0]
    assert.equal(result.word,preview.word)
    assert.equal(result.load?.material??null,preview.load?.material??null)
    if(action==='Put in')assert.equal(result.load.material,item)
    g.separate(result.id)
    assert.deepEqual(s.bag.sort(),[...order].sort())
   }
  }
 }
})

test('inventory transfers work in both orders, including mixtures and loaded vessels',()=>{
 for(const reverse of [false,true]){
  const s=start(undefined,{}),g=new TownSession(s)
  assert.ok(s.world.apply(['BOWL','BUTTER','FLOUR','CUP'].map(w=>[w,pack])))
  const pair=(a,b)=>reverse?g.combine(b,a):g.combine(a,b)
  pair('BUTTER','BOWL')
  pair('FLOUR','CUP')
  const cup=s.world.held('CUP'),bowl=s.world.held('BOWL')
  pair('CUP','BOWL')
  assert.equal(s.world.child(bowl).word,'BATTER')
  assert.ok(!s.world.child(cup))
 }
})

test('a changing receiver updates the choice without acting on the player’s behalf',()=>{
 const {axle,chute}=sites.mill
 const s=start(undefined,{mill:{[axle]:'WATERWHEEL',[chute]:'BOWL'}})
 const g=new TownSession(s)
 travel(s,'mill',at(9,3))
 assert.ok(s.world.apply([['PAN',pack]]))
 const pan=s.world.held('PAN'),bowl=s.world.at(square('mill',chute))
 assert.ok(s.world.apply([['BUTTER',inside(pan)]]))
 g.target(chute,null,pan.id)
 g.tick(.1)
 assert.deepEqual(g.options,['Swap','Pour'])
 g.tick(8)
 assert.deepEqual(g.options,['Mix'])
 assert.equal(g.outcomes[0].label,'BOWL holds BATTER')
 g.resolve('Pour')
 assert.equal(s.world.child(pan).word,'BUTTER')
 g.resolve('Mix')
 assert.equal(s.world.child(bowl).word,'BATTER')
})

test('control modes follow the selected instance and available gestures',()=>{
 const s=start(undefined,{}),g=new TownSession(s)
 assert.equal(g.controlMode,'explore')
 s.world.apply([['TEACUP',pack],['WHEEL',square('mill',sites.mill.axle)]])
 assert.ok(g.detachable(sites.mill.axle))
 assert.equal(g.controlMode,'carrying')
 g.select(s.world.held('TEACUP').id)
 assert.equal(g.controlMode,'split')
 g.separate()
 g.select(s.world.held('TEA').id)
 assert.equal(g.controlMode,'selected')
 g.select(s.world.held('CUP').id)
 assert.equal(g.controlMode,'choose')
 g.resolve('Put in')
 g.select(s.world.held('CUP').id)
 assert.equal(g.controlMode,'unpack')
})

for(const method of ['selected','drag']){
 test('cargo travels independently of the crew and player inventory via '+method,()=>{
  const s=start(undefined,{quay:{}}),events=[]
  const g=new TownSession(s,e=>{if(e.type==='result')events.push(e.result)})
  travel(s,'quay',at(8,5))
  assert.ok(s.world.apply([['WHEELBARROW',pack],['CAKE',square('quay',at(8,4))]]))
  interact(s,at(8,4),'use','WHEELBARROW')
  const cart=s.towed,cake=s.world.child(cart)
  if(method==='selected'){
   g.select(cart.id)
   visit(g,sites.quay.boat)
  }else{
   interact(s,at(10,4),'place',cart.id)
   g.carry(at(10,4),sites.quay.boat)
   for(let i=0;i<60&&g.path;i++)g.tick(.13)
  }
  assert.ok(!s.towed)
  const cargo=()=>s.world.at(square(s.room,sites[s.room].freight))
  assert.equal(cargo().id,cart.id)
  visit(g,sites.quay.skipper)
  assert.match(events.at(-1).lines[0],/can’t leave.*first mate/)
  assert.equal(s.room,'quay')
  assert.equal(s.world.child(cargo()).id,cake.id)
  s.awake=true
  visit(g,sites.quay.skipper)
  g.exit(events.at(-1).offer.direction)
  for(let i=0;i<60&&g.path;i++)g.tick(.13)
  assert.equal(s.room,'island')
  assert.equal(s.world.child(cargo()).id,cake.id)
  assert.ok(!s.world.at(square('quay',sites.quay.freight)))
  visit(g,sites.island.freight)
  assert.equal(s.towed.id,cart.id)
  assert.equal(s.world.child(s.towed).id,cake.id)
 })
}

for(const word of ['ROCK CAKE','CUPCAKE','PANCAKE','TEACAKE','HONEY CAKE','CAKE BAR','HONEYCOMB CAKE']){
 test(word+' stays on the stand while Pip reacts, and taps back into the pack',()=>{
  const s=start(undefined,{island:{}})
  travel(s,'island',at(7,4))
  assert.ok(s.world.apply([[word,pack]]))
  const events=[],g=new TownSession(s,e=>events.push(e))
  const id=s.world.held(word).id
  g.select(id)
  visit(g,sites.island.table)
  const event=events.filter(e=>e.type==='result').at(-1)
  assert.equal(event.result.id,'pip')
  assert.notEqual(event.effect,'reject')
  assert.equal(s.world.at(square('island',sites.island.table)).id,id)
  assert.equal(s.ending,null)
  visit(g,sites.island.table)
  assert.ok(s.world.held(id))
 })
}

test('alternate joins in the world use the same join cue as the rack',()=>{
 const s=start(undefined,{}),events=[],g=new TownSession(s,e=>events.push(e))
 const n=s.pos+1
 assert.ok(s.world.apply([['WOOD',pack],['FIRE',square(s.room,n)]]))
 g.select(s.world.held('WOOD').id)
 visit(g,n)
 const choice=g.outcomes.find(o=>o.word==='WOOD FIRE')
 g.resolve(choice.key)
 assert.equal(events.at(-1).effect,'join')
 assert.equal(s.world.at(square(s.room,n)).word,'WOOD FIRE')
})

for(const action of ['tap','take','carry','collectInto'])test(action+' rejects a replacement item during the walk',()=>{
 const n=at(10,5),addr=square('mill',n)
 const s=start(undefined,{mill:{[n]:'WHEEL'}})
 assert.ok(s.world.apply([['FLY',pack]]))
 const events=[],session=new TownSession(s,e=>{if(e.type==='result')events.push(e.result)})
 const original=session.pickup(n)
 if(action==='carry')session.carry(n,at(8,5))
 else if(action==='collectInto')session.collectInto(n,s.world.held('FLY').id)
 else session.target(n,action==='take'?'take':undefined)
 assert.equal(session.focus,n)
 assert.ok(s.world.apply([[original,null],['WHEEL',addr]]))
 for(let i=0;i<60&&session.path;i++)session.tick(.12)
 assert.deepEqual(events,[false])
 assert.equal(session.source(n),'WHEEL')
 assert.notEqual(session.sourceId(n),original.id)
 assert.deepEqual(s.bag,['FLY'])
})

test('action cues use the underlying operation, including refreshed choices',()=>{
 const session=new TownSession(),events=[]
 const give={key:'gift',label:'Give',verb:'Give',operation:'Mix'}
 const perform=(key,action)=>events.push([key,action])
 session.decide(()=>[give],perform)
 let options=[give,{key:'talk',verb:'Talk'}]
 session.decide(()=>options,perform)
 options=[{...give,operation:'Transfer'},options[1]]
 session.resolve('gift')
 assert.deepEqual(events,[['gift','Mix']])
 session.resolve('gift')
 assert.deepEqual(events,[['gift','Mix'],['gift','Transfer']])
})

test('the through track wraps in either direction by tap and by walking, without taking a train trip',()=>{
 for(const [direction,edge,landing,face] of [['E',14,1,'right'],['W',0,13,'left']]){
  for(const tap of [true,false]){
   const s=start(),events=[],session=new TownSession(s,e=>events.push(e))
   travel(s,'freight',at(7,5))
   const before=s.world.snapshot()
   if(tap)visit(session,at(edge,5))
   else{
    session.move(direction)
    for(let i=0;i<10&&s.pos!==at(landing,5);i++)session.tick(.12)
   }
   assert.equal(s.room,'freight')
   assert.equal(s.pos,at(landing,5))
   assert.equal(session.face,face)
   assert.deepEqual(events.filter(e=>e.wrap!=null).map(e=>e.wrap),[at(edge,5)])
   assert.deepEqual(s.world.snapshot(),before)
   visit(session,at(7,0))
   assert.equal(s.room,'works')
  }
 }
})

test('the station crossing takes eight steps at both replay and display rates',()=>{
 for(const hz of [10,30,60,120]){
  const session=new TownSession()
  travel(session.state,'station',at(7,7))
  for(let i=0;i<hz;i++)session.tick(1/hz)
  session.exit('E')
  let frames=0
  while(session.path&&frames<hz*2){
   session.tick(1/hz)
   frames++
  }
  assert.equal(session.state.room,'works')
  assert.ok(Math.abs(frames/hz-8*.116)<=1/hz,hz+' Hz took '+frames+' frames')
 }
})
