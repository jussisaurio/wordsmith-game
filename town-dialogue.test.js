import test from 'node:test'
import assert from 'node:assert/strict'
import {start,interact,travel,advance} from './town-engine.js'
import {pack,square,inside} from './town-world.js'
import {sites,at} from './town-map.js'
import {routeFor} from './tools/town-paths.js'
import {replay} from './tools/town-fuzz.js'
import {joke} from './town-lines.js'

const speak=(s,id,word)=>interact(s,sites[s.room][id],'use',word).lines[0]

test('a visit without the cake, a return with it and free play have distinct conversations',()=>{
 const path=routeFor(1)
 const load=path.findIndex(([op,word,target])=>op==='use'&&target==='output')
 const r=replay(path.slice(0,load))
 assert.ifError(r.issue)
 const s=r.g.state
 function step(...action){assert.ok(r.step(action),action.join(' '))}
 step('go','N')
 assert.match(speak(s,'skipper'),/crew/)
 step('go','E')
 assert.match(speak(s,'pip'),/Where’s the wedding cake/)
 assert.match(speak(s,'skipper'),/ride back/)
 step('go','W')
 step('go','S')
 step('use','WHEELBARROW','output')
 step('go','N')
 assert.match(speak(s,'skipper'),/four seats/)
 step('go','E')
 assert.match(speak(s,'skipper'),/made it to the island/)
 step('tap','table')
 assert.ok(s.ending)
 assert.match(speak(s,'pip'),/broom/)
 assert.equal(speak(s,'groom'),'…')
 assert.match(speak(s,'skipper'),/pear/)
 step('go','W')
 step('go','S')
 assert.match(speak(s,'baker'),/broom/)
})

test('the skipper sees stowed cargo and Pip sees the same cake before delivery',()=>{
 const s=start(undefined,{quay:{[sites.quay.freight]:'WHEELBARROW'}})
 travel(s,'quay',at(10,5))
 const cart=s.world.at(square('quay',sites.quay.freight))
 assert.ok(s.world.apply([['CAKE',inside(cart)]]))
 assert.match(speak(s,'skipper'),/first mate/)
 s.awake=true
 assert.match(speak(s,'skipper'),/four seats/)
 interact(s,sites.quay.boat)
 assert.equal(s.room,'island')
 assert.match(speak(s,'skipper'),/made it to the island/)
 assert.match(speak(s,'pip'),/There’s my cake/)
 assert.equal(s.ending,null)
})

test('showing an item preserves the greeting and delivery leaves the pack behind',()=>{
 const s=start(undefined,{island:{[at(7,5)]:'CAKE'}})
 travel(s,'island',at(7,4))
 assert.ok(s.world.apply([['FLOWER',pack],['ROCK CAKE',pack]]))
 assert.match(speak(s,'pip','FLOWER'),/ear/)
 assert.match(speak(s,'pip'),/bake it yourself/)
 assert.deepEqual(s.bag,[])
 assert.match(speak(s,'pip'),/broom/)
})

test('the wheel aside works whether loose or mounted',()=>{
 assert.ok(joke('WHEEL'))
 assert.doesNotMatch(joke('WHEEL'),/permission to leave/)
})

test('a cake parked on the pier is visible but is not a passenger',()=>{
 const path=routeFor(1)
 const r=replay(path.slice(0,path.findLastIndex(([op,n])=>op==='go'&&n==='E')))
 assert.ifError(r.issue)
 const s=r.g.state
 assert.ok(r.step(['use','WHEELBARROW',at(5,5)]))
 assert.match(speak(s,'skipper'),/waiting for another ferry/)
 assert.ok(r.step(['go','E']))
 assert.match(speak(s,'pip'),/Where’s the wedding cake/)
})

test('the baker describes the oven separately from missing ingredients',()=>{
 for(const ingredients of [[],['FLOUR'],['BUTTER'],['FLOUR','BUTTER'],['BATTER']]){
  const s=start()
  travel(s,'bakery',at(6,4))
  assert.ok(s.world.apply([...ingredients,'WOOD','FIRE'].map(word=>[word,pack])))
  const {oven,baker}=sites.bakery
  function check(status){
   const {lines}=interact(s,baker)
   const mixed=ingredients.includes('BATTER')
   assert.match(lines[0],mixed?/batter/:/baking the cake yourself/)
   assert.equal(lines[1],'Kitchen’s yours. '+status)
   assert.equal(lines.length,mixed||ingredients.length===2?2:3)
   for(const word of ['FLOUR','BUTTER']){
    assert.equal((lines[2]||'').includes(word.toLowerCase()),!mixed&&!ingredients.includes(word))
   }
  }
  check('Haven’t lit the oven yet.')
  interact(s,oven,'use','WOOD')
  check('Haven’t lit the oven yet.')
  interact(s,oven,'take')
  interact(s,oven,'use','FIRE')
  check('The oven’s still cold.')
  interact(s,oven,'use','WOOD')
  check('The oven’s hot.')
 }
})

test('offers and placements keep the same joke and outcome, but only placement moves the item',()=>{
 for(const word of ['CAKE BAR','CAKE PAN','CUPCAKE','HONEY CAKE','HONEYCOMB CAKE','PANCAKE','ROCK CAKE','TEACAKE']){
  const s=start(undefined,{})
  travel(s,'island',at(7,4))
  const {pip,table}=sites.island
  assert.ok(s.world.apply([[word,pack]]))
  const id=s.world.held(word).id
  const shown=interact(s,pip,'use',id)
  assert.deepEqual(shown.outcome,{kind:'declined',word,text:'Pip won’t accept '+word+'.'})
  assert.equal(shown.lines.length,1)
  assert.ok(s.world.held(id))
  const placed=interact(s,table,'use',id)
  assert.deepEqual(placed,shown)
  assert.equal(s.world.at(square('island',table)).id,id)
  assert.equal(s.ending,null)
  assert.equal(interact(s,table,'take'),word)
  assert.ok(s.world.held(id))
 }
})

test('dialogue follows the actual offer inside a container and leaves unrelated banter alone',()=>{
 const s=start(undefined,{})
 travel(s,'island',at(7,4))
 assert.ok(s.world.apply([['WHEELBARROW',pack],['BEDPAN',pack]]))
 const cart=s.world.held('WHEELBARROW')
 const show=()=>interact(s,sites.island.pip,'use',cart.id)
 assert.equal(show().outcome,undefined)
 assert.equal(interact(s,sites.island.pip,'use','BEDPAN').outcome,undefined)
 assert.ok(s.world.apply([['PANCAKE',inside(cart)]]))
 const reply=show()
 assert.equal(reply.outcome.word,'PANCAKE')
 assert.match(reply.lines[0],/sat on/)
 assert.equal(s.world.child(cart).word,'PANCAKE')
 assert.equal(interact(s,sites.island.pip).outcome,undefined)
})

test('a blocked handoff never claims the offered item is wrong or consumes it',()=>{
 const s=start(undefined,{island:{[sites.island.table]:'BEDPAN'},bakery:{[sites.bakery.counter]:'BOWL',[sites.bakery.dish]:'ROCK'}})
 travel(s,'bakery',at(5,4))
 const bowl=s.world.at(square('bakery',sites.bakery.counter))
 assert.ok(s.world.apply([['WATER',inside(bowl)],['FLOUR',pack]]))
 const blocked=interact(s,sites.bakery.baker,'use','FLOUR')
 assert.equal(blocked.outcome.kind,'blocked')
 assert.equal(blocked.outcome.word,'FLOUR')
 assert.ok(s.world.held('FLOUR'))
 interact(s,sites.bakery.dish,'take')
 interact(s,sites.bakery.baker,'use','FLOUR')
 assert.equal(s.world.at(square('bakery',sites.bakery.dish)).word,'FLOUR')
 travel(s,'island',at(7,4))
 const cart=square('island',at(6,4))
 assert.ok(s.world.apply([['WHEELBARROW',cart]]))
 assert.ok(s.world.apply([['CAKE',inside(s.world.at(cart))]]))
 interact(s,at(6,4),'take')
 const reply=interact(s,sites.island.pip)
 assert.equal(reply.outcome.kind,'blocked')
 assert.equal(reply.outcome.word,'CAKE')
 assert.equal(s.world.child(s.towed).word,'CAKE')
 assert.equal(s.ending,null)
 interact(s,sites.island.table,'take')
 assert.equal(interact(s,sites.island.pip).outcome,undefined)
 assert.equal(s.ending,'CAKE')
})

test('the innkeeper knows the guest, notices a failed breakfast and stops dropping clues after he wakes',()=>{
 const s=start()
 travel(s,'inn',at(8,4))
 assert.match(speak(s,'keeper'),/first mate/)
 assert.match(speak(s,'keeper'),/thunderstorm/)
 assert.ok(s.world.apply([['CRACKER',pack],['HONEY',pack]]))
 interact(s,sites.inn.bed,'use','CRACKER')
 assert.match(speak(s,'keeper'),/nose/)
 advance(s,4)
 assert.match(speak(s,'keeper'),/picky eater/)
 interact(s,sites.inn.bed,'use','HONEY')
 advance(s,20)
 assert.ok(s.crewReady)
 assert.match(speak(s,'keeper'),/mice/)
})

test('the gardener sees the same bees and comb as the player, including blooms in vessels',()=>{
 const s=start()
 travel(s,'orchard',at(6,5))
 const {hive}=sites.orchard
 assert.match(speak(s,'gardener'),/wedding/)
 const pot=square(s.room,at(4,3))
 assert.ok(s.world.apply([['BOWL',pot]]))
 assert.ok(s.world.apply([['BUTTERCUP',inside(s.world.at(pot))]]))
 assert.match(speak(s,'gardener'),/guard/)
 assert.equal(interact(s,hive,'take'),'HONEYCOMB')
 assert.match(speak(s,'gardener'),/missing honeycomb/)
 interact(s,at(4,3),'take')
 assert.match(speak(s,'gardener'),/empty cells/)
})

test('the reception changes local stories without leaking into preparations',()=>{
 const s=start()
 s.awake=true
 const cast=[
  ['mill','miller','broom'],['bakery','baker','broom'],['island','pip','broom'],
  ['inn','keeper','pear'],['orchard','gardener','pear'],['quay','skipper','pear']
 ]
 for(const [room,id] of cast){
  travel(s,room,at(5,5))
  assert.doesNotMatch(speak(s,id),/pear|broom/i)
 }
 s.ending='CAKE'
 for(const [room,id,word] of cast){
  travel(s,room,at(5,5))
  const first=speak(s,id)
  assert.ok(first.includes(word),id)
  assert.notEqual(speak(s,id),first)
  assert.equal(speak(s,id),first)
 }
})

test('dialogue follows the speaker across rooms and word reactions leave the cursor alone',()=>{
 const s=start()
 s.awake=true
 travel(s,'island',at(5,5))
 assert.ok(s.world.apply([['BED',pack]]))
 assert.match(speak(s,'skipper','BED'),/berth/)
 s.ending='CAKE'
 assert.match(speak(s,'skipper'),/pear/)
 interact(s,sites.island.boat)
 assert.equal(s.room,'quay')
 const reply=interact(s,sites.quay.skipper)
 assert.match(reply.lines[0],/cutlass you made/)
 assert.equal(reply.offer.direction,'E')
})

test('the baker sees ingredients even when the player drops them in the kitchen',()=>{
 const s=start()
 travel(s,'bakery',at(7,6))
 assert.ok(s.world.apply([['FLOUR',square(s.room,82)],['BUTTER',square(s.room,83)]]))
 assert.doesNotMatch(interact(s,sites.bakery.baker).lines.join(' '),/out of/)
})

test('a fallback conversation still offers travel while a specific joke stays an aside',()=>{
 const s=start()
 s.awake=true
 travel(s,'island',at(5,5))
 assert.ok(s.world.apply([['BED',pack],['WATER',pack]]))
 const show=w=>interact(s,sites.island.skipper,'use',w)
 assert.equal(show('BED').offer,undefined)
 assert.equal(show('WATER').offer.direction,'W')
})

test('the groom can joke about a prop between vows and nerves, until the flash',()=>{
 const s=start(undefined,{})
 travel(s,'island',at(7,4))
 assert.ok(s.world.apply([['COMB',pack]]))
 assert.match(speak(s,'groom','COMB'),/fork/)
 assert.match(speak(s,'groom'),/gull/)
 assert.match(speak(s,'groom','COMB'),/fork/)
 assert.match(speak(s,'groom'),/Pip/)
 assert.match(speak(s,'groom'),/gull/)
 s.ending='CAKE'
 assert.equal(speak(s,'groom','COMB'),'…')
})
