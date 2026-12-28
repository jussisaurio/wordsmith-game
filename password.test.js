import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,tileItem,advance} from './town-engine.js'
import {TownSession} from './town-interactions.js'
import {mill,kitchen} from './town-rules.js'
import {journal} from './town-journal.js'
import {pack,inside,slot,square} from './town-world.js'
import {checkpoint} from './town-checkpoints.js'
import {bindInventory,drive} from './tools/town-replay.js'
import {routeFor,cinemaRoute} from './tools/town-paths.js'
import {encodePassword,decodePassword} from './password.js'

function roundTrip(s){
 const code=encodePassword(s)
 const restored=decodePassword(code)
 assert.deepEqual(restored.world.snapshot(),s.world.snapshot())
 assert.deepEqual(restored,s)
 assert.equal(encodePassword(restored),code)
 return restored
}

test('resume after every input, including a moving crew, a loaded cart, the handover and the projector',()=>{
 let game=new TownSession()
 for(const input of [...routeFor(1),...cinemaRoute()]){
  const action=bindInventory(game.state,input)
  assert.ok(action&&drive(game,action),input.join(' '))
  game=new TownSession(roundTrip(game.state))
 }
 const s=game.state
 assert.equal(s.room,'cinema')
 assert.equal(s.tints,1)
 assert.equal(tileItem(s,s.sites.veniceEast.ned,'veniceEast')?.word,'TROUSER')
 assert.equal(tileItem(s,s.sites.venice.valet,'venice'),undefined)
})

test('dialogue, switch, return journey and different photographic subjects survive',()=>{
 for(const name of ['studio','delivery','loop','lighthouse','rocks','ship'])roundTrip(checkpoint(name))
 const game=new TownSession(roundTrip(checkpoint('lighthouse')))
 assert.ok(drive(game,['tap','porter']))
 assert.ok(drive(game,['accept']))
 assert.equal(game.state.room,'works')
 assert.equal(game.state.visitedStops.has('sea'),true)
})

test('a resumed reception keeps cut grass and permits another swing',()=>{
 const play=new TownSession(checkpoint('after'))
 assert.ok(play.swing())
 play.tick(.4)
 const resumed=new TownSession(roundTrip(play.state))
 assert.ok(resumed.state.mown.island.has(66))
 assert.ok(resumed.swing())
 resumed.tick(.4)
 assert.deepEqual(resumed.state.mown,play.state.mown)
})

test('a nested craft, a loaded vessel and separate slides retain their identities',()=>{
 const s=start(),game=new TownSession(s)
 assert.ok(s.world.apply([['HONEY',pack],['BUTTER',pack],['CRACKER',pack],['CUP',pack],
  ['SLIDE',pack,null,'ship'],['SLIDE',pack,null,'rocks'],['PEAR',pack]]))
 assert.ok(s.world.apply([['TEA',inside(s.world.held('CUP'))]]))
 for(const input of [['pair','HONEY','BUTTER'],['pair','HONEY BUTTER','CRACKER']])
  assert.ok(drive(game,bindInventory(s,input)))
 const t=roundTrip(s)
 const snack=t.world.held('HONEY BUTTER CRACKER')
 assert.ok(Object.isFrozen(snack.parts[0].parts))
 assert.equal(t.world.child(t.world.held('CUP')).word,'TEA')
 assert.equal(t.world.held('SLIDE'),undefined)
 assert.ok(t.world.apply([[snack,null]]))
 assert.ok(s.world.held(snack.id))
})

test('corrupt, oversized and truncated codes fail without changing the current run',()=>{
 const s=start(),code=encodePassword(s)
 assert.deepEqual(decodePassword(' '+code.slice(0,7)+'\n'+code.slice(7)),s)
 for(const bad of [null,'','W4.'+code.slice(3),'W2.'+code.slice(3),'W1.'+'a'.repeat(65536),code.slice(0,-1),code+'A']){
  assert.throws(()=>decodePassword(bad))
 }
 for(let i=0;i<code.length;i++){
  const bad=code.slice(0,i)+(code[i]==='A'?'B':'A')+code.slice(i+1)
  assert.throws(()=>decodePassword(bad))
 }
 assert.equal(encodePassword(s),code)
 // Even a valid checksum cannot put the player outside the walkable grid.
 const impossible=start()
 impossible.pos=0
 assert.throws(()=>decodePassword(encodePassword(impossible)))
})

test('invalid ownership cannot be installed and leaves the prior indexes intact',()=>{
 const s=start(),snapshot=s.world.snapshot()
 const [first,second]=snapshot.items
 assert.throws(()=>s.world.restore({...snapshot,items:[first,{...second,at:first.at}]}))
 assert.equal(s.world.at(first.at),first)
 assert.deepEqual(s.world.snapshot(),snapshot)
})

test('published W1 codes keep their identifier indices across cast edits',()=>{
 const code='W1.A0MEAQ4DQgAAAAAAABQAAJT43G4'
 const s=decodePassword(code)
 assert.equal(s.room,'mill')
 assert.match(encodePassword(s),/^W3\./)
})

test('edits follow sources across room reordering, additions, removals and relocated pickups',()=>{
 const s=start(),layout=structuredClone(s.layout)
 const find=word=>s.world.initial.find(it=>it.word===word)
 const bowl=find('BOWL')
 assert.ok(s.world.apply([[bowl,pack],[find('PAN'),pack],[find('ROCK'),null],['FLOUR',inside(bowl)]]))
 delete layout.inn[33]
 delete layout.orchard[81]
 delete layout.orchard[116]
 layout.mill={73:'ROCK',77:'WHEELBARROW'}
 layout.square[97]='APPLE'
 const create=()=>start(undefined,Object.fromEntries(Object.entries(layout).reverse()))
 const t=decodePassword(encodePassword(s),create)
 assert.equal(t.world.at('tile:mill:77').word,'WHEELBARROW')
 assert.equal(t.world.at('tile:square:97').word,'APPLE')
 assert.ok(!t.world.all().some(i=>['ROCK','BUTTERFLY'].includes(i.word)))
 assert.ok(t.world.held('PAN'))
 assert.notEqual(t.world.held('BOWL').id,bowl.id)
 assert.equal(t.world.child(t.world.held('BOWL')).word,'FLOUR')
 const again=decodePassword(encodePassword(t),create)
 assert.deepEqual(again.world.snapshot(),t.world.snapshot())
})

test('loads follow an untouched stock owner and fixtures follow their names',()=>{
 const s=start(),layout=structuredClone(s.layout),sites=structuredClone(s.sites)
 const bowl=s.world.initial.find(it=>it.word==='BOWL')
 const tea=s.world.initial.find(it=>it.word==='TEACUP')
 assert.ok(s.world.apply([['FLOUR',inside(bowl)],[tea,'tile:venice:'+sites.venice.nell]]))
 layout.inn[34]='APPLE'
 sites.venice.nell=100
 const t=decodePassword(encodePassword(s),()=>start(undefined,layout,{sites}))
 assert.equal(t.world.at('tile:venice:100').word,'TEACUP')
 assert.equal(t.world.child(t.world.at(bowl.at)).word,'FLOUR')
})

test('a displaced player resumes beside a newly occupied tile',()=>{
 const s=decodePassword('W1.C14AAAAAAAAUAAA9vxVl')
 assert.equal(s.room,'freight')
 assert.ok([79,95,109,93].includes(s.pos))
 roundTrip(s)
})

test('a pre-garden password cannot grant a second set of plants',()=>{
 const layout=structuredClone(start().layout)
 delete layout.allotment
 layout.station[124]='PLANTS'
 layout.diner[start().sites.diner.board]='SPRING ONION'
 for(const destination of [pack,null]){
  const old=start(undefined,layout)
  assert.ok(old.world.apply([[old.world.at('tile:station:124'),destination]]))
  const s=decodePassword(encodePassword(old))
  assert.equal(tileItem(s,s.sites.allotment.aubergines,'allotment').word,'EGG')
  assert.equal(s.world.all().filter(it=>it.word==='PLANTS').length,destination?1:0)
  roundTrip(s)
 }
})

test('saved floor drops stay reachable when a seat replaces their tile',()=>{
 const sites=structuredClone(start().sites)
 delete sites.freight.kit
 const old=start(undefined,undefined,{sites})
 const olive=old.world.initial.find(it=>it.word==='OLIVE')
 assert.ok(old.world.apply([[olive,'tile:freight:95'],['EGG','tile:freight:80']]))
 const s=decodePassword(encodePassword(old))
 assert.equal(s.world.at('tile:freight:80').word,'EGG')
 assert.equal(s.world.at('tile:freight:96').word,'OLIVE')
 roundTrip(s)
})

test('historical hotel drops survive the new drinks table and bartender',()=>{
 // OLIVE dropped on the old floor in e0991b2 (W1) and a2f7d5e (W2).
 for(const code of ['W1.A2EAAAAAAR8DDW0AFAAAyWGaAw','W2.A2EAAAAAAQEfAw0AbQAUAADNGog7',
                    'W1.A2EAAAAAAR8DDV4AFAAAL-BYVQ','W2.A2EAAAAAAQEfAw0AXgAUAAArm0pt']){
  const s=decodePassword(code)
  assert.equal(tileItem(s,109,'veniceEast').word,'WINEGLASS')
  assert.ok(['tile:veniceEast:110','tile:veniceEast:95'].includes(s.world.all().find(it=>it.word==='OLIVE').at))
  roundTrip(s)
 }
})

test('a completed W2 mill stays completed after collecting its output',()=>{
 const s=decodePassword('W2.A2EA3wEAQBK0HAZm8XAAQBfWF1qrHogAQBgAAAAAAAABSAEBAAAAEzRBQiYxDzZKCUsdAAlFR0dQTEFOVFNTYmVQV1haAAIUSAMDAQwAFSIEAwENABYCSCIAzOVlcQ')
 assert.ok(s.milled)
 assert.ok(s.world.apply([[s.world.at(s.production.mills[0].storage),pack]]))
 advance(s,8)
 assert.equal(s.bin.amount,0)
 roundTrip(s)
})

test('a photographic subject survives inside a crafted word',()=>{
 const s=start()
 assert.ok(s.world.apply([['ROCK',pack],['SLIDE',pack,null,'ship']]))
 assert.ok(drive(new TownSession(s),bindInventory(s,['pair','ROCK','SLIDE'])))
 const t=roundTrip(s)
 assert.ok(drive(new TownSession(t),bindInventory(t,['split','ROCKSLIDE'])))
 assert.equal(t.world.held('SLIDE').subject,'ship')
})

test('a shared checkpoint imports discoveries into the current chapter journal',()=>{
 const s=decodePassword(encodePassword(checkpoint('spring')))
 let data='[]'
 const storage={getItem:()=>data,setItem:(key,value)=>{data=value}}
 journal(storage).observe(s)
 const book=journal(storage)
 assert.deepEqual(book.read().words,[])
 book.visit(s.room)
 assert.ok(book.read().words.includes('CLOCK'))
})

test('production follows each fixture across a change in machine order',()=>{
 const grinder={...mill,room:'square'},stove={...kitchen,room:'inn',seconds:16}
 const layout={mill:{},bakery:{},square:{[grinder.input]:'WATERWHEEL'},inn:{[stove.work]:'PAN'}}
 const sites={...start().sites,square:{axle:grinder.input,chute:grinder.outlet},inn:{oven:stove.work,output:stove.output}}
 const create=(mills,kitchens)=>start(undefined,layout,{sites,production:{mills,kitchens}})
 const s=create([mill,grinder],[kitchen,stove])
 const pan=s.world.at(square(stove.room,stove.work))
 assert.ok(s.world.apply([['BATTER',inside(pan)],['WOOD',slot(stove.room,stove.work,'fuel')],
  ['FIRE',slot(stove.room,stove.work,'ignition')]]))
 advance(s,8)
 const t=decodePassword(encodePassword(s),()=>create([grinder,mill],[stove,kitchen]))
 assert.ok(t.milled)
 assert.equal(t.baking,.5)
 assert.equal(t.production.mills[1].milled,false)
 assert.equal(t.production.kitchens[1].baking,0)
 assert.ok(t.world.apply([[t.world.at(t.production.mills[0].storage),pack]]))
 advance(t,8)
 assert.equal(t.bin.amount,0)
 assert.equal(t.world.at(t.production.kitchens[0].output).word,'CAKE')
})

test('W3 accepts a padded room number and writes its shortest encoding',()=>{
 const code='W3.A2EAAAAAABM0QUImMQ82SglLHQAJRUdHUExBTlRTU2JlUFdYWgAAFAAAgReyOA'
 const padded='W3.gwBhAAAAAAATNEFCJjEPNkoJSx0ACUVHR1BMQU5UU1NiZVBXWFoAABQAANtQHoM'
 assert.deepEqual(decodePassword(padded),decodePassword(code))
 assert.equal(encodePassword(decodePassword(padded)),code)
})
