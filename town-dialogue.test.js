import test from 'node:test'
import assert from 'node:assert/strict'
import {start,interact,travel} from './town-engine.js'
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
 step('tap','boat')
 assert.match(speak(s,'pip'),/Where’s the wedding cake/)
 assert.match(speak(s,'skipper'),/ride back/)
 step('tap','boat')
 step('go','S')
 step('use','WHEELBARROW','output')
 step('go','N')
 assert.match(speak(s,'skipper'),/family of four/)
 step('tap','boat')
 assert.match(speak(s,'skipper'),/made it to the island/)
 step('tap','table')
 assert.ok(s.ending)
 assert.match(speak(s,'pip'),/saved you a seat/)
 assert.match(speak(s,'groom'),/married/)
 assert.match(speak(s,'skipper'),/Crumbs/)
 step('tap','boat')
 step('go','S')
 assert.match(speak(s,'baker'),/like the cake/)
})

test('the skipper sees stowed cargo and Pip sees the same cake before delivery',()=>{
 const s=start(undefined,{quay:{[sites.quay.freight]:'WHEELBARROW'}})
 travel(s,'quay',at(10,5))
 const cart=s.world.at(square('quay',sites.quay.freight))
 assert.ok(s.world.apply([['CAKE',inside(cart)]]))
 assert.match(speak(s,'skipper'),/first mate/)
 s.awake=true
 assert.match(speak(s,'skipper'),/family of four/)
 interact(s,sites.quay.boat)
 assert.equal(s.room,'island')
 assert.match(speak(s,'skipper'),/made it to the island/)
 assert.match(speak(s,'pip'),/There’s my cake/)
 assert.equal(s.ending,null)
})

test('item reactions do not skip greetings or ask for another wedding cake after delivery',()=>{
 const s=start(undefined,{island:{[at(7,5)]:'CAKE'}})
 travel(s,'island',at(7,4))
 assert.ok(s.world.apply([['FLOWER',pack],['ROCK CAKE',pack]]))
 assert.match(speak(s,'pip','FLOWER'),/ear/)
 assert.match(speak(s,'pip'),/bake it yourself/)
 assert.match(speak(s,'pip','ROCK CAKE'),/More cake/)
 assert.match(speak(s,'pip'),/saved you a seat/)
})

test('the wheel aside works whether loose or mounted',()=>{
 assert.ok(joke('WHEEL'))
 assert.doesNotMatch(joke('WHEEL'),/permission to leave/)
})

test('a cake parked on the pier is visible but is not a passenger',()=>{
 const path=routeFor(1)
 const r=replay(path.slice(0,path.findIndex(([op,n])=>op==='tap'&&n==='boat')))
 assert.ifError(r.issue)
 const s=r.g.state
 assert.ok(r.step(['use','WHEELBARROW',at(5,5)]))
 assert.match(speak(s,'skipper'),/waiting for another ferry/)
 assert.ok(r.step(['tap','boat']))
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
