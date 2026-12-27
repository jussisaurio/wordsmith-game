import {createCatalog} from './town-catalog.js'
import {pack,square} from './town-world.js'
import {ready} from './town-process.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {desserts,start as startTown,tile,travel,interact,separate,pair,pairOutcomes,park,unload,beeTarget,advance,pour,unpack} from './town-engine.js'
import {at,distance,floor,sites,sources as stockLayout,route,exits,canPlace} from './town-map.js'
import {explore} from './reach.js'
import {splits} from './engine.js'

// Stress the shared work surface by starting both pieces of bakeware together.
// Map reachability and return-to-source checks still use the shipped layout.
const sources={
 ...stockLayout,
 inn:Object.fromEntries(Object.entries(stockLayout.inn).filter(([,word])=>word!=='PAN')),
 bakery:{...stockLayout.bakery,[at(5,3)]:'PAN'}
}
const start=()=>startTown(undefined,sources)

// Every word must still be in the bag, on a map, or loaded on the cart.
// Decompose recursively so the test also catches duplicating a compound.
const roots=w=>w==='BATTER'?['FLOUR','BUTTER']:splits(w)[0]?.flatMap(roots)??[w]
const stock=objects=>Object.values(objects).flatMap(room=>Object.values(room))
const original=stock(sources).flatMap(roots)
function check(s){
 assert.ok(floor(s.room,s.pos),s.room+' spawn '+s.pos)
 const expected=original.slice()
 if(s.baked){
  assert.ok(expected.includes('BUTTER'))
  expected.splice(expected.indexOf('BUTTER'),1,'CAKE')
 }

 const items=s.world.all().map(it=>it.word)
 assert.equal(s.heat,Boolean(s.fuel&&s.ignition))
 if(s.milled&&!s.baked)expected.push('FLOUR')
 assert.deepEqual(items.flatMap(roots).sort(),expected.sort())
}

function walk(s,n,radius=0){
 const steps=route(s.room,s.pos,n,radius)
 assert.ok(steps,'unreachable '+s.room+' '+n)
 for(const next of steps){
  assert.equal(distance(s.pos,next),1)
  assert.ok(floor(s.room,next))
  s.pos=next
 }
 assert.ok(distance(s.pos,n)<=radius)
}
function go(s,...rooms){
 for(const room of rooms){
  const gate=exits(s.room).find(e=>e.to===room)
  assert.ok(gate,s.room+' to '+room)
  walk(s,gate.approach)
  travel(s,room,gate.spawn)
  check(s)
 }
}
function act(s,n,word,verb='use'){
 walk(s,n,1)
 interact(s,n,verb,word)
 check(s)
}
function locate(s,word){
 const entry=Object.entries(s.objects[s.room]).find(([,v])=>v===word)
 assert.ok(entry,'missing '+word+' in '+s.room)
 return +entry[0]
}
function take(s,word){
 act(s,locate(s,word),undefined,'take')
 assert.ok(s.bag.includes(word),word+' did not fit')
}
function make(s,word){
 const proof=explore(s.bag).proof(word)
 assert.ok(proof,word+' from '+s.bag)
 for(const move of proof){
  const [a,b]=move.from
  if(b){
   const choice=pairOutcomes(s,a,b).find(o=>o.verb==='Join'&&o.word===move.to[0])
   assert.ok(choice,move.to[0])
   pair(s,a,b,choice.key)
  }else separate(s,a)
  check(s)
  assert.deepEqual([...s.bag].sort(),move.tiles)
 }
}

test('every gate, prop and usable floor cell is reachable on foot',()=>{
 for(const room of Object.keys(sites)){
  for(const gate of exits(room)){
   if(room!=='island'){
    const reverse=exits(gate.to).find(e=>e.to===room&&e.approach===gate.spawn)
    if(gate.d===gate.fixture||gate.door)assert.equal(gate.door??gate.fixture,reverse.door??reverse.fixture)
    else assert.equal(reverse.d,{N:'S',E:'W',S:'N',W:'E'}[gate.d])
    assert.equal(gate.spawn,reverse.approach)
   }
   const from=gate.approach
   assert.ok(floor(room,from))
   assert.ok(floor(gate.to,gate.spawn))
   assert.ok(!canPlace(room,from))
   for(let n=0;n<150;n++){
    if(floor(room,n))assert.ok(route(room,from,n),room+' isolated cell '+n)
   }
   for(const n of [...Object.values(sites[room]),...Object.keys(stockLayout[room]).map(Number)]){
    assert.ok(route(room,from,n,1),room+' inaccessible interaction '+n)
   }
  }
 }
})

function butterfly(s){
 go(s,'orchard')
 take(s,'BUTTERFLY')
 make(s,'BUTTER')
 assert.ok(s.bag.includes('FLY'))
 go(s,'mill')
}

function install(s){
 take(s,'WHEELBARROW')
 butterfly(s)
 make(s,'FLYWHEEL')
 act(s,sites.mill.axle,'FLYWHEEL')
 assert.equal(s.drive,'FLYWHEEL')
}

const orders=[
 ['FLOUR','WOOD','FIRE','BUTTER'],
 ['FIRE','WOOD','BUTTER','FLOUR'],
 ['BUTTER','FLOUR','WOOD','FIRE'],
 ['FLOUR','FIRE','BUTTER','WOOD']
]
function bake(order=orders[0]){
 const s=start()
 install(s)
 act(s,sites.mill.axle)
 assert.equal(s.bin.amount,0)
 advance(s,12)
 assert.equal(s.bin.amount,1)
 assert.ok(s.milled)
 act(s,sites.mill.chute,undefined,'take')
 assert.ok(s.bag.includes('FLOUR'))
 assert.equal(s.bin.amount,0)
 take(s,'FLYWHEEL')
 assert.equal(s.drive,null)
 make(s,'WHEELBARROW')
 act(s,at(4,5),'FLY','place')
 go(s,'quay')
 take(s,'WOOD');take(s,'FIRECRACKER')
 go(s,'bakery')
 make(s,'FIRE')
 const {oven,output,counter}=sites.bakery
 for(const word of order){
  advance(s,5)
  assert.equal(s.baking,0,'started without '+word)
  if(word==='BUTTER'||word==='FLOUR'){
   if(tile(s,oven)){
    act(s,oven,word,'Mix')
    assert.equal(s.contents.BOWL.material,'BATTER')
   }else{
    act(s,counter,word,'Put in')
    assert.equal(s.contents.BOWL.material,word)
    take(s,'BOWL')
    act(s,oven,'BOWL')
   }
  }else act(s,oven,word)
 }
 assert.equal(s.baked,false)
 assert.equal(s.contents.BOWL.material,'BATTER')
 advance(s,.2)
 assert.ok(s.baking>0)
 act(s,oven,undefined,'take')
 assert.equal(tile(s,oven),'BOWL')
 advance(s,5)
 check(s)
 assert.equal(tile(s,output),'CAKE')
 assert.equal(s.baked,true)
 act(s,output,undefined,'take')
 assert.equal(tile(s,output),'CAKE')
 return s
}

function wake(s){
 go(s,'square')
 take(s,'FLOWERBED')
 make(s,'FLOWER')
 go(s,'inn','orchard')
 act(s,sites.orchard.hive,undefined,'take')
 assert.equal(tile(s,sites.orchard.hive),'HONEYCOMB')
 act(s,sites.orchard.hive,'FLOWER')
 assert.ok(beeTarget(s))
 take(s,'HONEYCOMB')
 go(s,'inn')
 act(s,sites.inn.bed,'HONEYCOMB')
 assert.ok(!s.awake)
 advance(s,10)
 assert.ok(s.crewReady)
}

for(const order of orders){
 for(const delivery of ['CAKE',...desserts]){
  test(order.at(-1)+' last, to the wedding with '+delivery,()=>{
   const s=bake(order)
   wake(s)
   const ingredient=splits(delivery)[0]?.find(w=>w!=='CAKE')
   if(ingredient==='ROCK'){
    go(s,'orchard')
    take(s,'ROCK')
    go(s,'inn')
   }
   if(['HONEY','HONEYCOMB'].includes(ingredient))take(s,'HONEYCOMB')
   if(['TEA','CUP'].includes(ingredient))take(s,'TEACUP')
   go(s,'square','bakery')
   if(ingredient==='PAN')take(s,'PAN')
   if(ingredient)make(s,ingredient)
   act(s,sites.bakery.output,ingredient||'WHEELBARROW',ingredient?'Join':'Load')
   assert.ok(s.cargo||s.bag.includes(delivery))
   go(s,'quay')
   act(s,sites.quay.boat)
   assert.equal(s.room,'island')
   if(ingredient){
    act(s,sites.island.table,delivery)
    assert.equal(s.ending,null)
    assert.equal(tile(s,sites.island.table),delivery)
    act(s,sites.island.table,undefined,'take')
    walk(s,sites.island.pip,1)
    assert.equal(interact(s,sites.island.pip,'use',delivery).id,'pip')
    assert.equal(s.ending,null)
    assert.ok(s.bag.includes(delivery))
    separate(s,delivery)
    check(s)
    assert.ok(s.bag.includes(ingredient))
   }
   act(s,sites.island.table)
   assert.equal(s.ending,'CAKE')
   assert.equal(tile(s,sites.island.table),'CAKE')
   assert.ok(!s.cargo&&!s.bag.includes(delivery))
   act(s,sites.island.table,undefined,'take')
   assert.equal(tile(s,sites.island.table),'CAKE')
  })
 }
}

test('taking, splitting and returning do not depend on the number of unrelated words held',()=>{
 const s=start()
 butterfly(s)
 go(s,'square','bakery')
 take(s,'PAN')
 go(s,'square')
 take(s,'WATER')
 take(s,'FLOWERBED')
 go(s,'inn')
 take(s,'TEACUP')
 assert.equal(s.bag.length,6)
 make(s,'CUP')
 assert.equal(s.bag.length,7)
 make(s,'TEACUP')
 act(s,at(3,4),'TEACUP')
 check(s)
 assert.ok(!s.bag.includes('TEACUP'))
 take(s,'TEACUP')
 assert.equal(s.bag.length,6)
})

test('unloading and splitting a dessert leave the cake reachable even after a failed crossing',()=>{
 const s=bake()
 act(s,sites.bakery.output,'WHEELBARROW')
 take(s,'PAN')
 go(s,'quay')
 act(s,sites.quay.boat)
 assert.equal(s.room,'quay')
 unload(s)
 check(s)
 act(s,locate(s,'CAKE'),'PAN','Join')
 assert.ok(s.bag.includes('PANCAKE'))
 separate(s,'PANCAKE')
 check(s)
 assert.ok(s.bag.includes('PAN')&&!s.bag.includes('CAKE'))
 act(s,locate(s,'CAKE'),'WHEELBARROW')
 assert.ok(s.cargo)
})

test('a different bloom can draw the swarm, and taking it away closes access',()=>{
 const s=start()
 butterfly(s)
 go(s,'square','inn')
 take(s,'TEACUP')
 make(s,'BUTTERCUP')
 go(s,'orchard')
 act(s,sites.orchard.hive,'BUTTERCUP')
 assert.ok(beeTarget(s))
 take(s,'BUTTERCUP')
 assert.ok(!beeTarget(s))
 act(s,sites.orchard.hive,undefined,'take')
 assert.equal(tile(s,sites.orchard.hive),'HONEYCOMB')
})

test('each reachable word has artwork, an interaction and a reversible spelling',async()=>{
 const {drawWord}=await import('./town-art.js')
 const {combinations,join}=await import('./engine.js')
 const {townSources,railwaySources}=await import('./town-map.js')
 const {stationWords,homophone}=await import('./gramophone.js')
 const {fixtures}=await import('./town-rules.js')
 const catalog=await import('./town-catalog.js')
 function vocabulary(layout,products=[],transform=()=>null){
  const gifts=Object.values(fixtures).flatMap(({gift})=>gift&&Object.hasOwn(layout,gift.room)?[gift.word]:[])
  const words=new Set([...stock(layout),...gifts,...products])
  const recipes=Object.keys(layout).flatMap(room=>Object.keys(sites[room]).map(id=>fixtures[id]?.recipe)).filter(Boolean)
  let count
  do{
   count=words.size
   for(const w of words){
    for(const p of splits(w).flat())words.add(p)
    if(transform(w))words.add(transform(w))
   }
   for(const c of combinations([...words]))words.add(c.word)
   for(const {inputs,product} of recipes)if(inputs.every(w=>words.has(w)))words.add(product)
  }while(count<words.size)
  return words
 }
 // No inventory can cross the photograph. Combine only within a chapter.
 const station=vocabulary(railwaySources,[],word=>homophone(word)||catalog.props(word).extract?.product)
 assert.deepEqual(station,new Set(stationWords))
 const words=new Set([...vocabulary(townSources,['CAKE','FLOUR']),...station])
 const ctx=new Proxy({},{get:(target,k)=>target[k]??(()=>{})})
 for(const w of words){
  assert.ok(drawWord(ctx,w,1),w)
  for(const pair of splits(w))assert.equal(join(...pair),w)
 }
})

function cupTrip(){
 const s=start()
 install(s)
 go(s,'square','bakery')
 act(s,sites.bakery.dish,'BUTTER')
 take(s,'PAN')
 go(s,'square','inn')
 take(s,'TEACUP')
 make(s,'CUP')
 go(s,'square','mill')
 act(s,sites.mill.axle)
 advance(s,12)
 assert.equal(s.bin.amount,1)
 act(s,sites.mill.chute,'CUP')
 assert.equal(s.contents.CUP.amount,1)
 assert.equal(s.bin.amount,0)
 const bag=s.bag.slice()
 pair(s,'TEA','CUP','Join')
 assert.deepEqual(s.bag,bag)
 check(s)
 return s
}

test('one cup holds the entire batch and the baker can empty it',()=>{
 const s=cupTrip()
 act(s,sites.mill.chute,'PAN')
 assert.ok(!s.contents.PAN?.amount)
 advance(s,12)
 assert.equal(s.bin.amount,0)
 go(s,'square','bakery')
 act(s,sites.bakery.baker,'CUP')
 assert.equal(ready(s),true)
 assert.equal(s.contents.CUP.amount,0)
 assert.equal(s.contents.BOWL.material,'FLOUR')
 take(s,'BUTTER')
 act(s,sites.bakery.baker,'BUTTER')
 assert.equal(s.contents.BOWL.material,'BATTER')
 check(s)
 make(s,'TEACUP')
 assert.equal(s.baked,false)
})

test('there is no partial sack to pick up after filling a cup',()=>{
 const s=cupTrip()
 act(s,sites.mill.chute,undefined,'take')
 assert.ok(!s.bag.includes('FLOUR'))
 assert.equal(s.bin.amount,0)
 unpack(s,'CUP')
 check(s)
 assert.ok(s.bag.includes('FLOUR'))
 go(s,'square','bakery')
 act(s,sites.bakery.counter,'FLOUR')
 assert.equal(ready(s),true)
})

test('water can leave and return to the spring without duplicating a tile',()=>{
 const s=start()
 go(s,'square','inn')
 take(s,'TEACUP')
 make(s,'CUP')
 go(s,'square')
 act(s,sites.square.spring,'CUP')
 assert.equal(s.contents.CUP.material,'WATER')
 assert.equal(s.contents.CUP.amount,1)
 assert.equal(tile(s,sites.square.spring),undefined)
 act(s,sites.square.spring,'CUP')
 assert.equal(tile(s,sites.square.spring),'WATER')
 make(s,'TEACUP')
})

test('a parked vessel fills as grain is milled, and can transfer its load after pickup',()=>{
 const s=start()
 go(s,'square','bakery')
 take(s,'PAN')
 go(s,'square','mill')
 install(s)
 act(s,sites.mill.chute,'PAN')
 assert.equal(tile(s,sites.mill.chute),'PAN')
 act(s,sites.mill.axle)
 for(let frame=0;frame<600&&!s.milled;frame++){
  advance(s,1/60)
  check(s)
  assert.equal(s.contents.PAN.amount,Number(s.mill.progress===1))
 }
 assert.ok(s.milled)
 assert.equal(s.bin.amount,0)
 take(s,'PAN')
 assert.equal(s.contents.PAN.material,'FLOUR')
 take(s,'FLYWHEEL')
 make(s,'WHEELBARROW')
 pour(s,'PAN','WHEELBARROW')
 check(s)
 assert.equal(s.contents.WHEELBARROW.amount,1)
 act(s,sites.mill.chute,'WHEELBARROW')
 assert.equal(s.contents.WHEELBARROW.amount,1)
 go(s,'square','bakery')
 act(s,at(5,3),'PAN')
 assert.equal(tile(s,at(5,3)),'PAN')
 check(s)
 assert.ok(stock(s.objects).includes('PAN'))
})

test('stream-driven milling works without an extra push and leaves the butterfly intact',()=>{
 const s=start()
 take(s,'WHEELBARROW')
 go(s,'square')
 take(s,'WATER')
 go(s,'mill')
 make(s,'WATERWHEEL')
 act(s,sites.mill.axle,'WATERWHEEL')
 advance(s,12)
 assert.equal(s.bin.amount,1)
 assert.equal(s.objects.orchard[at(6,5)],'BUTTERFLY')
 check(s)
})

{
 const drive='WHEEL'
 test(drive+' slips without grinding and can be rebuilt into a working drive',()=>{
  const s=start()
  assert.deepEqual(Object.values(s.objects[s.room]),['WHEELBARROW'])
  take(s,'WHEELBARROW')
  make(s,drive)
  act(s,sites.mill.axle,drive)
  assert.equal(s.drive,drive)
  for(let i=0;i<10;i++)act(s,sites.mill.axle)
  advance(s,60)
  assert.equal(s.mill.progress,0)
  assert.equal(s.bin.amount,0)
  take(s,drive)
  butterfly(s)
  make(s,'FLYWHEEL')
  act(s,sites.mill.axle,'FLYWHEEL')
  act(s,sites.mill.axle)
  advance(s,12)
  assert.equal(s.bin.amount,1)
  check(s)
 })
}

for(const carrier of ['BOWL','WHEELBARROW']){
 test(carrier+' can collect, leave the counter, return, bake and remain reusable',()=>{
  const s=start()
  install(s)
  act(s,sites.mill.axle)
  advance(s,12)
  take(s,'FLYWHEEL')
  if(carrier==='WHEELBARROW')make(s,carrier)
  go(s,'square','bakery')
  act(s,sites.bakery.dish,'BUTTER')
  take(s,'BOWL')
  go(s,'square','mill')
  act(s,sites.mill.chute,carrier)
  assert.equal(s.contents[carrier].amount,1)
  go(s,'square','bakery')
  act(s,sites.bakery.counter,carrier,'place')
  assert.ok(ready(s))
  take(s,carrier)
  assert.ok(!ready(s))
  go(s,'quay')
  take(s,'WOOD');take(s,'FIRECRACKER')
  go(s,'bakery')
  make(s,'FIRE')
  act(s,sites.bakery.oven,'WOOD')
  act(s,sites.bakery.oven,'FIRE')
  advance(s,4)
  assert.equal(s.baking,0)
  if(carrier!=='BOWL'){
   act(s,sites.bakery.oven,carrier)
   advance(s,4)
   assert.equal(s.baking,0)
   assert.ok(s.bag.includes(carrier))
   assert.equal(s.contents[carrier].material,'FLOUR')
   pour(s,carrier,'BOWL')
   check(s)
  }
  take(s,'BUTTER')
  pair(s,'BUTTER','BOWL','Mix')
  check(s)
  assert.equal(s.contents.BOWL.material,'BATTER')
  act(s,sites.bakery.oven,'BOWL')
  advance(s,.2)
  act(s,sites.bakery.oven,undefined,'take')
  assert.equal(tile(s,sites.bakery.oven),'BOWL')
  go(s,'square')
  advance(s,4)
  go(s,'bakery')
  assert.equal(tile(s,sites.bakery.output),'CAKE')
  take(s,'BOWL')
  assert.equal(s.contents[carrier].amount,0)
  check(s)
 })
}

test('a water-filled mixing vessel rejects flour and keeps both materials',()=>{
 const s=start()
 go(s,'square','bakery')
 take(s,'BOWL')
 go(s,'square')
 act(s,sites.square.spring,'BOWL')
 go(s,'mill')
 install(s)
 act(s,sites.mill.axle)
 advance(s,12)
 act(s,sites.mill.chute)
 go(s,'square','bakery')
 act(s,sites.bakery.counter,'BOWL')
 act(s,sites.bakery.counter,'FLOUR')
 assert.equal(s.contents.BOWL.material,'WATER')
 assert.ok(s.bag.includes('FLOUR'))
 assert.ok(!ready(s))
})

test('physical placement into a vessel is reversible from the counter or the pack',()=>{
 const s=start()
 butterfly(s)
 go(s,'square','bakery')
 const pan=locate(s,'PAN')
 act(s,pan,'BUTTER','place')
 assert.equal(s.contents.PAN.material,'BUTTER')
 act(s,pan,undefined,'empty')
 assert.ok(s.bag.includes('BUTTER'))
 act(s,pan,'BUTTER')
 take(s,'PAN')
 act(s,sites.bakery.counter,'PAN','Swap')
 assert.equal(tile(s,sites.bakery.dish),undefined)
 assert.equal(tile(s,sites.bakery.counter),'PAN')
 assert.equal(s.contents.PAN.material,'BUTTER')
 assert.ok(s.bag.includes('BOWL'))
 act(s,sites.bakery.counter,undefined,'empty')
 pour(s,'BUTTER','BOWL')
 check(s)
 assert.equal(s.contents.BOWL.material,'BUTTER')
 unpack(s,'BOWL')
 check(s)
 assert.ok(s.bag.includes('BUTTER'))
})

test('ambiguous actions require an explicit choice between storing and joining',()=>{
 const s=start()
 butterfly(s)
 go(s,'square','inn')
 take(s,'TEACUP')
 make(s,'CUP')
 act(s,at(5,5),'CUP','place')
 const before=s.world.all()
 for(const verb of ['place','use']){
  assert.equal(interact(s,at(5,5),verb,'BUTTER'),false)
  assert.deepEqual(s.world.all(),before)
 }
 act(s,at(5,5),'BUTTER','Put in')
 assert.equal(s.contents.CUP.material,'BUTTER')
 act(s,at(5,5),undefined,'empty')
 act(s,at(5,5),'BUTTER','Join')
 assert.equal(tile(s,at(5,5)),'BUTTERCUP')
})

test('moving an object between containers respects size and preserves both words',()=>{
 const s=start()
 go(s,'square','bakery')
 take(s,'PAN')
 go(s,'square','inn')
 take(s,'TEACUP')
 go(s,'orchard')
 take(s,'ROCK')
 pour(s,'ROCK','PAN')
 pour(s,'PAN','TEACUP')
 assert.equal(s.contents.PAN.material,'ROCK')
 assert.equal(s.contents.TEACUP.amount,0)
 check(s)
 unpack(s,'PAN')
 pour(s,'ROCK','TEACUP')
 assert.ok(s.bag.includes('ROCK'))
 check(s)
})

test('a mounted wheel can be completed in place without a second copy',()=>{
 const s=start()
 take(s,'WHEELBARROW')
 make(s,'WHEEL')
 act(s,sites.mill.axle,'WHEEL')
 butterfly(s)
 act(s,sites.mill.axle,'FLY')
 assert.equal(s.drive,'FLYWHEEL')
 act(s,sites.mill.axle)
 advance(s,8)
 assert.equal(s.bin.amount,1)
 check(s)
})

test('the mill communicates through motion without reporting the fit or next move',async()=>{
 const {active,identify}=await import('./town-view.js')
 const s=start(),n=sites.mill.axle
 take(s,'WHEELBARROW')
 make(s,'WHEEL')
 assert.equal(interact(s,n,'use','WHEEL'),'')
 assert.ok(active(s,n))
 assert.equal(identify(s,n,''),s.drive)
 assert.equal(interact(s,n),'')
 advance(s,.3)
 assert.ok(s.mill.angle>0)
 assert.equal(s.mill.progress,0)
 butterfly(s)
 interact(s,n,'use','FLY')
 assert.equal(identify(s,n,''),s.drive)
 assert.equal(interact(s,n),'')
 advance(s,.3)
 assert.ok(s.mill.progress>0)
 check(s)
})

test('fuel stays cold, ignition is recoverable and removing either stops heating',()=>{
 const s=start()
 const {oven}=sites.bakery
 go(s,'quay')
 take(s,'WOOD');take(s,'FIRECRACKER')
 go(s,'bakery')
 make(s,'FIREWOOD')
 act(s,oven,'FIREWOOD','place')
 advance(s,12)
 assert.equal(s.fuel,'FIREWOOD')
 assert.equal(s.heat,false)
 act(s,oven,undefined,'take')
 make(s,'FIRE')
 act(s,oven,'WOOD')
 assert.equal(s.fuel,'WOOD')
 advance(s,4)
 assert.equal(s.heat,false)
 act(s,oven,'FIRE')
 assert.equal(s.heat,true)
 act(s,oven,undefined,'take')
 assert.ok(s.bag.includes('FIRE'))
 assert.equal(s.heat,false)
 act(s,oven,undefined,'take')
 assert.ok(s.bag.includes('WOOD'))
 act(s,oven,'FIRE')
 assert.equal(s.ignition,'FIRE')
 assert.equal(s.heat,false)
 act(s,oven,'WOOD')
 assert.equal(s.heat,true)
})

test('a loaded bowl stays in the oven, bakes there and returns empty',()=>{
 const s=start()
 const {counter,oven,output,dish}=sites.bakery
 install(s)
 go(s,'square','bakery')
 act(s,dish,'BUTTER')
 assert.equal(tile(s,dish),'BUTTER')
 take(s,'BOWL')
 go(s,'square','mill')
 act(s,sites.mill.axle)
 advance(s,12)
 act(s,sites.mill.chute,'BOWL')
 go(s,'quay')
 take(s,'WOOD');take(s,'FIRECRACKER')
 make(s,'FIRE')
 go(s,'bakery')
 act(s,oven,'BOWL','place')
 assert.equal(tile(s,oven),'BOWL')
 assert.equal(tile(s,counter),undefined)
 assert.equal(ready(s),true)
 act(s,oven,'WOOD')
 advance(s,12)
 assert.equal(s.baking,0)
 assert.equal(s.contents.BOWL.material,'FLOUR')
 act(s,oven,'FIRE')
 advance(s,10)
 assert.equal(s.baking,0,'butter across the room cannot bake')
 assert.equal(tile(s,dish),'BUTTER')
 assert.equal(s.contents.BOWL.material,'FLOUR')
 take(s,'BUTTER')
 act(s,oven,'BUTTER','Mix')
 assert.equal(s.contents.BOWL.material,'BATTER')
 advance(s,.2)
 assert.equal(s.bakeSource,oven)
 act(s,oven,undefined,'take')
 assert.equal(tile(s,oven),'BOWL')
 advance(s,5)
 check(s)
 assert.equal(tile(s,output),'CAKE')
 assert.equal(tile(s,counter),undefined)
 assert.equal(tile(s,oven),'BOWL')
 assert.equal(s.contents.BOWL.amount,0)
 take(s,'BOWL')
 assert.equal(s.heat,true)
 act(s,oven,undefined,'take')
 assert.ok(s.bag.includes('FIRE'))
})

test('an occupied oven never reroutes a full vessel or starts a counter bake through it',()=>{
 const s=start(),{oven,counter,dish,output}=sites.bakery
 install(s)
 go(s,'square','bakery')
 act(s,dish,'BUTTER')
 take(s,'BOWL')
 take(s,'PAN')
 go(s,'square')
 act(s,sites.square.spring,'PAN')
 go(s,'mill')
 act(s,sites.mill.axle)
 advance(s,12)
 act(s,sites.mill.chute,'BOWL')
 go(s,'quay')
 take(s,'WOOD');take(s,'FIRECRACKER')
 make(s,'FIRE')
 go(s,'bakery')
 act(s,counter,'BOWL','place')
 act(s,oven,'PAN','place')
 assert.equal(tile(s,oven),'PAN')
 assert.equal(tile(s,counter),'BOWL')
 act(s,oven,'FIRE')
 act(s,oven,'WOOD')
 advance(s,5)
 assert.equal(s.baking,0)
 take(s,'PAN')
 advance(s,5)
 assert.equal(s.baking,0)
 act(s,oven,'PAN')
 take(s,'BOWL')
 act(s,oven,'BOWL','place')
 assert.equal(tile(s,oven),'BOWL')
 assert.equal(tile(s,counter),undefined)
 assert.ok(s.bag.includes('PAN'))
 assert.equal(s.contents.BOWL.material,'FLOUR')
 assert.equal(s.contents.PAN.material,'WATER')
 take(s,'BUTTER')
 act(s,oven,'BUTTER','Mix')
 advance(s,.1)
 assert.equal(s.bakeSource,oven)
 advance(s,5)
 assert.equal(tile(s,output),'CAKE')
 assert.equal(s.contents.PAN.material,'WATER')
 check(s)
})

test('loose starting items can be returned and owned stock requires a handover',async()=>{
 const {defaultAction}=await import('./town-engine.js')
 for(const [room,stock] of Object.entries(stockLayout)){
  for(const [key,w] of Object.entries(stock)){
   const n=+key,s=startTown()
   s.room=room
   const handover=s.bindings.get(square(room,n))?.f.handover
   if(handover){
    assert.equal(handover.stock,w)
    assert.equal(defaultAction(s,n),'use')
    assert.equal(interact(s,n,'take'),false)
    assert.equal(tile(s,n),w)
    continue
   }
   if(room==='orchard'&&w==='HONEYCOMB')s.world.apply([['FLOWER',square(room,at(4,3))]])
   assert.equal(defaultAction(s,n),'take')
   interact(s,n,defaultAction(s,n))
   assert.ok(s.bag.includes(w),w)
   interact(s,n,defaultAction(s,n,w),w)
   assert.equal(tile(s,n),w,w)
   assert.equal(s.bag.length,0)
  }
 }
})

test('parking at the quay keeps the cake in its own cart while the player goes elsewhere',()=>{
 const s=bake()
 act(s,sites.bakery.output,'WHEELBARROW')
 go(s,'quay')
 const cart=s.towed,load=s.world.child(cart)
 assert.equal(load.word,'CAKE')
 park(s)
 check(s)
 assert.equal(s.cargo,null)
 const n=locate(s,'WHEELBARROW')
 go(s,'bakery')
 wake(s)
 take(s,'TEACUP')
 go(s,'square')
 take(s,'WATER')
 go(s,'bakery')
 take(s,'PAN')
 take(s,'BOWL')
 assert.ok(s.bag.includes('CRACKER'))
 assert.equal(s.bag.length,6)
 go(s,'quay')
 assert.equal(tile(s,n),'WHEELBARROW')
 act(s,n,undefined,'take')
 assert.equal(s.towed.id,cart.id)
 assert.equal(s.world.child(s.towed).id,load.id)
 act(s,sites.quay.boat)
 assert.equal(s.room,'island')
 act(s,sites.island.table)
 assert.equal(s.ending,'CAKE')
})

for(const [target,source] of [['PAN','BOWL'],['BOWL','PAN']]){
 test('two loaded vessels must mix before baking in the '+target,()=>{
  const s=start(),{oven,counter,output}=sites.bakery
  install(s)
  act(s,sites.mill.axle)
  advance(s,12)
  act(s,sites.mill.chute,undefined,'take')
  go(s,'square','bakery')
  act(s,locate(s,'PAN'),'BUTTER','Put in')
  act(s,counter,'FLOUR','Put in')
  take(s,target)
  act(s,oven,target)
  go(s,'quay')
  take(s,'WOOD');take(s,'FIRECRACKER')
  make(s,'FIRE')
  go(s,'bakery')
  act(s,oven,'WOOD')
  act(s,oven,'FIRE')
  advance(s,8)
  assert.equal(s.baking,0)
  assert.equal(s.contents.PAN.material,'BUTTER')
  assert.equal(s.contents.BOWL.material,'FLOUR')
  take(s,source)
  act(s,oven,source,'Mix')
  assert.equal(tile(s,oven),target)
  assert.equal(s.contents[target].material,'BATTER')
  assert.ok(s.bag.includes(source))
  assert.equal(s.contents[source].amount,0)
  advance(s,8)
  assert.equal(tile(s,output),'CAKE')
  assert.equal(s.contents[target].amount,0)
  check(s)
 })
}

test('a photograph retains its subject when used as a component',()=>{
 const s=startTown(undefined,{})
 assert.ok(s.world.apply([['SLIDE',pack,null,'ship'],['ROCK',pack]]))
 assert.ok(pair(s,'SLIDE','ROCK'))
 assert.ok(separate(s,'ROCKSLIDE'))
 assert.equal(s.world.held('SLIDE').subject,'ship')
})

test('splitting two bulky components reserves separate landing squares',()=>{
 const s=startTown(createCatalog({FIRE:{portable:false},WOOD:{portable:false}}),{})
 assert.ok(s.world.apply([['FIREWOOD',pack]]))
 assert.ok(separate(s,'FIREWOOD'))
 const items=s.world.all()
 assert.deepEqual(items.map(i=>i.word),['FIRE','WOOD'])
 for(const item of items)assert.match(item.at,/^tile:mill:/)
 assert.notEqual(items[0].at,items[1].at)
})

test('a delivery outside the finale leaves the rest of the pack alone',()=>{
 const order={room:'island',table:sites.island.table,recipient:'pip',distance:1,line:'Thank you.'}
 const s=startTown(createCatalog({PARCEL:{tags:['tiered']}}),{},{deliveries:[order]})
 travel(s,order.room,at(5,5))
 assert.ok(s.world.apply([['PARCEL',pack],['WOOD',pack]]))
 assert.ok(interact(s,order.table,'use','PARCEL'))
 assert.equal(tile(s,order.table),'PARCEL')
 assert.ok(s.world.held('WOOD'))
 assert.equal(s.ending,null)
})
