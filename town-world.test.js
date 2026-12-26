import test from 'node:test'
import assert from 'node:assert/strict'
import {World,inside,pack,slot,square,towing} from './town-world.js'
import {createCatalog} from './town-catalog.js'

const bench=n=>square('workshop',n)
const world=(words,catalog=createCatalog())=>new World(catalog,{workshop:words})

function rejected(w,...edits){
 const before=w.all()
 assert.equal(w.apply(edits),false)
 assert.deepEqual(w.all(),before)
 for(const item of before){
  if(item.at!==pack)assert.equal(w.at(item.at),item)
 }
}

test('two instances of the same word retain distinct contents in the pack and after placement',()=>{
 const w=world(['CUP','CUP','TEA','WATER'])
 const [a,b,tea,water]=w.all()
 assert.notEqual(a.id,b.id)
 assert.ok(w.apply([[a,pack],[b,pack],[tea,inside(a)],[water,inside(b)]]))
 const [first,second]=w.all().filter(item=>item.at===pack)
 assert.equal(w.child(first).word,'TEA')
 assert.equal(w.child(second).word,'WATER')
 assert.ok(w.apply([[second,bench(0)],[first,bench(1)]]))
 assert.equal(w.child(w.at(bench(0))).id,water.id)
 assert.equal(w.child(w.at(bench(1))).id,tea.id)
})

test('multi-object swaps validate final occupancy and never commit half a failed edit',()=>{
 const w=world(['PAN','BOWL','ROCK','CUP'])
 const [pan,bowl,rock,cup]=w.all()
 rejected(w,[pan,bench(1)])
 rejected(w,[pan,bench(1)],[bowl,bench(0)],[rock,inside(cup)])
 assert.ok(w.apply([[pan,bench(1)],[bowl,bench(0)],[rock,inside(bowl)]]))
 assert.equal(w.at(bench(1)).id,pan.id)
 assert.equal(w.at(bench(0)).id,bowl.id)
 assert.equal(w.child(w.at(bench(0))).id,rock.id)
})

test('an occupied container cannot be destroyed without accounting for its contents',()=>{
 const w=world(['TEACUP','HONEY','WATER'])
 const [cup,honey,water]=w.all()
 assert.ok(w.apply([[honey,inside(cup)]]))
 rejected(w,[water,inside(cup)])
 rejected(w,[cup,null],['CUP',pack],['TEA',pack])
 assert.ok(w.apply([[cup,null],[w.child(cup),pack],['CUP',pack],['TEA',pack]]))
 assert.equal(w.held('HONEY').id,honey.id)
 assert.deepEqual(w.all().map(it=>it.word).sort(),['CUP','HONEY','TEA','WATER'])
})

test('stale, cloned and cross-world actor references cannot duplicate or move an object',()=>{
 const w=world(['ROCK'])
 const stone=w.at(bench(0))
 rejected(w,[stone,pack],[stone,bench(1)])
 rejected(w,[{...stone},pack])
 rejected(w,[world(['ROCK']).at(bench(0)),pack])
 assert.ok(w.apply([[stone,pack]]))
 rejected(w,[stone,bench(1)])
 assert.equal(w.held('ROCK').id,stone.id)
})

test('new vehicle and cargo capabilities support towing, parking, recovery and delivery',()=>{
 const catalog=createCatalog({WAGON:{capacity:7,tags:['cart']},PIANO:{portable:false,size:7},BOX:{capacity:7}})
 const w=world(['WAGON','PIANO','BOX'],catalog)
 const [wagon,piano,box]=w.all()
 rejected(w,[piano,pack])
 rejected(w,[box,towing])
 rejected(w,[wagon,pack],[piano,inside(wagon)])
 assert.ok(w.apply([[wagon,towing],[piano,inside(wagon)]]))
 const pier=square('pier',4)
 assert.ok(w.apply([[w.at(towing),pier]]))
 assert.equal(w.at(towing),undefined)
 assert.equal(w.child(w.at(pier)).id,piano.id)
 rejected(w,[w.at(pier),pack])
 assert.ok(w.apply([[w.at(pier),towing]]))
 assert.ok(w.apply([[w.at(towing),pack],[w.child(wagon),square('stage',8)]]))
 assert.equal(w.at(square('stage',8)).id,piano.id)
 assert.equal(w.held('WAGON').id,wagon.id)
})

test('fixture slots are independent of their supporting tile and reject double occupancy',()=>{
 const w=world(['FIRE','WOOD','PAN','FIREWOOD'])
 const [fire,wood,pan,extra]=w.all()
 const burner=slot('workshop',6,'burner'),fuel=slot('workshop',6,'fuel')
 assert.ok(w.apply([[fire,burner],[wood,fuel],[pan,bench(6)]]))
 rejected(w,[extra,fuel])
 assert.ok(w.apply([[w.at(bench(6)),pack]]))
 assert.equal(w.at(burner).word,'FIRE')
 assert.equal(w.at(fuel).word,'WOOD')
})

test('cyclic and missing owners are rejected even when the sizes fit',()=>{
 const w=world(['BOX','BOX'],createCatalog({BOX:{capacity:2,size:1}}))
 const [a,b]=w.all()
 rejected(w,[a,inside(a)])
 rejected(w,[a,inside(b)],[b,inside(a)])
 rejected(w,[a,inside(b)],[b,null])
})

test('all addresses are canonical and cannot bypass single occupancy',()=>{
 const w=world(['CUP','TEA','WATER'])
 const [cup,tea,water]=w.all()
 for(const address of ['nowhere','inside:01','inside:1e0','inside:1.0','inside:+1',
  'tile::1','tile:workshop:01','tile:workshop:-1','tile:workshop:1:','tile:workshop:1:a:b']){
  rejected(w,[tea,inside(cup)],[water,address])
 }
 rejected(w,['  ',pack])
})

test('inventory references resolve the requested instance even with repeated spellings',()=>{
 const w=world(['CUP','CUP'])
 const [a,b]=w.all()
 assert.equal(w.held(a.id),undefined)
 assert.ok(w.apply([[a,pack],[b,pack]]))
 assert.equal(w.held(a.id).id,a.id)
 assert.equal(w.held(b.id).id,b.id)
 assert.ok(w.apply([[w.held(b.id),bench(2)]]))
 assert.equal(w.held(b.id),undefined)
 assert.equal(w.held('CUP').id,a.id)
})

test('preparing ownership is side effect free and a stale plan cannot overwrite another move',()=>{
 const w=world(['CUP','TEA'])
 const [cup,tea]=w.all()
 const commit=w.prepare([[tea,inside(cup)]])
 assert.equal(w.at(bench(1)),tea)
 assert.ok(w.apply([[cup,pack]]))
 assert.equal(commit(),false)
 assert.equal(w.at(bench(1)),tea)
 assert.equal(w.held(cup.id).id,cup.id)
})
