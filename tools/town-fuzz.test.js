import {square,pack} from '../town-world.js'
import {kitchen} from '../town-rules.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {checkTown,fuzzTown,replay} from './town-fuzz.js'
import {routeFor,cinemaRoute,pantsRoute,pressRoute} from './town-paths.js'
import {bindInventory,drive,reference} from './town-replay.js'
import {checkpoint} from '../town-checkpoints.js'
import {TownSession} from '../town-interactions.js'

test('a replay selects a specific exposure and rejects a stale or ambiguous slide',()=>{
 const s=checkpoint('rocks'),g=new TownSession(s)
 const original=bindInventory(s,['use','SLIDE','projector'])[1]
 assert.equal(original.subject,'lighthouse')
 for(const action of [['tap','porter'],['accept'],['go','E'],['detach','projector']]){
  assert.ok(drive(g,action))
  checkTown(s)
 }
 const rock=reference(g.inventory.find(i=>i.subject==='rocks'))
 for(const ref of ['SLIDE',{...original,subject:rock.subject},{id:rock.id,word:rock.word}]){
  assert.equal(bindInventory(s,['use',ref,'projector']),undefined)
 }
 const action=JSON.parse(JSON.stringify(['use',rock,'projector']))
 assert.deepEqual(bindInventory(s,action),action)
 assert.ok(drive(g,action))
 checkTown(s)
 assert.equal(s.world.at(square('cinema',s.sites.cinema.projector)).id,rock.id)
 assert.deepEqual(bindInventory(s,['use','SLIDE','projector'])[1],original)
})

test('every intended route completes and seeded mutations replay deterministically',()=>{
 const options={seed:4187,runs:8,steps:6}
 const report=fuzzTown(options)
 assert.equal(report.baselines,30)
 assert.ok(report.milestones.tints>=6)
 assert.ok(report.milestones.departed>=6)
 assert.ok(report.rooms.includes('rocks')&&report.rooms.includes('coast'))
 assert.deepEqual(report.findings,[])
 assert.deepEqual(fuzzTown(options),report)
 assert.ok(report.actions>Array.from({length:30},(_,i)=>routeFor(i).length).reduce((a,b)=>a+b))
})

test('the signed note accounts for exactly one payment after reversing the record',()=>{
 const s=checkpoint('bar'),g=new TownSession(s)
 for(const input of [...pantsRoute(),['use','PANTS','gramophone'],['use','PLANTS','gramophone'],
  ['go','E'],['go','E'],['use','PANTS','ned'],['tap','ned']]){
  assert.ok(drive(g,bindInventory(s,input)))
  checkTown(s)
 }
 assert.ok(s.world.held('NOTE'))
 assert.ok(s.world.apply([['PANTS',pack]]))
 assert.throws(()=>checkTown(s),{code:'conservation'})
})

test('only an emptied counter accounts for the spent note',()=>{
 const s=checkpoint('bar'),g=new TownSession(s)
 const path=pressRoute(),trade=path.pop()
 for(const step of path)assert.ok(drive(g,bindInventory(s,step)))
 checkTown(s)
 assert.ok(s.world.apply([[s.world.held('NOTE'),null]]))
 assert.throws(()=>checkTown(s),{code:'conservation'})
 assert.ok(s.world.apply([['NOTE',pack]]))
 assert.ok(drive(g,bindInventory(s,trade)))
 checkTown(s)
 assert.ok(s.world.apply([['NOTE',pack]]))
 assert.throws(()=>checkTown(s),{code:'conservation'})
})

test('only tinting accounts for dye disappearing after the press',()=>{
 const path=[...routeFor(0),...cinemaRoute()]
 const before=replay(path.slice(0,-1))
 assert.ifError(before.issue)
 const s=before.g.state
 assert.equal(s.world.at(square('cinema',s.sites.cinema.projector)).subject,'monochrome')
 assert.ok(s.world.apply([[s.world.held('DYE'),null]]))
 assert.throws(()=>checkTown(s),{code:'conservation'})
 const after=replay(path)
 assert.ifError(after.issue)
 assert.equal(after.g.state.tints,1)
 assert.equal(after.g.state.world.held('DYE'),undefined)
 after.g.state.tints=2
 assert.throws(()=>checkTown(after.g.state),{code:'tint'})
})

test('an offered pancake cannot finish the route until it is split',()=>{
 const path=routeFor(6)
 const r=replay(path.slice(0,path.findIndex(a=>a[0]==='split'&&a[1]==='PANCAKE')))
 assert.ifError(r.issue)
 assert.equal(r.g.state.room,'island')
 assert.ok(!r.g.state.ending)
 assert.ok(r.g.state.world.carried('PANCAKE'))
 assert.equal(replay(path).g.state.ending,'CAKE')
})

test('independent checks catch false wins, crossings and impossible production',()=>{
 const s=replay([]).g.state
 s.ending='PANCAKE'
 assert.throws(()=>checkTown(s),{code:'delivery'})
 s.ending=null
 s.production.kitchens[0].baked=true
 assert.throws(()=>checkTown(s),{code:'bake'})
 s.production.kitchens[0].baked=false
 s.mill.progress=1
 assert.throws(()=>checkTown(s),{code:'conservation'})
 const win=replay(routeFor(0)).g.state
 win.awake=false
 assert.throws(()=>checkTown(win),{code:'crossing'})
})

test('a recreated fire cannot silently substitute for a stale replay operand',()=>{
 const firstSplit=[['go','E'],['tap','FIRECRACKER'],['split','FIRECRACKER']]
 const setup=[...firstSplit,['pair','FIRE','CRACKER','Join'],['split','FIRECRACKER']]
 const first=replay(firstSplit).g.state.world.held('FIRE')
 const before=replay(setup)
 assert.ifError(before.issue)
 const {id,word}=before.g.state.world.held('FIRE')
 assert.notEqual(first.id,id)
 const second={id,word}
 const result=replay([...setup,['use',second,80]])
 assert.ifError(result.issue)
 assert.deepEqual(result.trace.at(-1),['use',second,80])
 const again=replay(JSON.parse(JSON.stringify(result.trace)))
 for(const r of [result,again]){
  assert.ifError(r.issue)
  assert.ok(r.g.state.world.held('CRACKER'))
  assert.equal(r.g.state.world.at('tile:quay:80')?.id,second.id)
 }
 for(const ref of [first,{...second,id:999},{...second,word:'WOOD'}]){
  assert.equal(replay([...setup,['use',ref,80]]).trace.length,before.trace.length)
 }
})

test('the shipped pan can bake a wedding cake in either ingredient order',()=>{
 for(const index of [0,1]){
  const actions=routeFor(index).flatMap(action=>{
   if(action[2]==='counter')return [['pair',action[1],'PAN']]
   if(action[1]==='counter')return []
   if(action[1]==='BOWL')return [['use','PAN','oven']]
   return [action]
  })
  const r=replay(actions)
  assert.ifError(r.issue)
  assert.equal(r.g.state.ending,'CAKE')
  assert.equal(r.g.state.world.at(square(kitchen.room,kitchen.work)).word,'PAN')
 }
})

test('authored routes stop at missing inputs and unavailable choices without substituting a default',()=>{
 const wheel=[['tap','WHEELBARROW'],['split','WHEELBARROW']]
 const path=routeFor(0),kitchen=path.slice(0,path.findIndex(a=>a[2]==='counter'))
 for(const [setup,action,words] of [
  [wheel,['pair','WHEEL','BARROW','Bogus'],['WHEEL','BARROW']],
  [wheel,['use','WHEEL','axle','Bogus'],['WHEEL']],
  [[...wheel,['use','WHEEL',80]],['collect',80,'BARROW','Bogus'],['WHEEL','BARROW']],
  [kitchen,['pair','BUTTER','CUP','Bogus'],['BUTTER','CUP']],
  [[],['drag','WHEELBARROW',80,'Bogus'],['WHEELBARROW']],
  [wheel,['split','MISSING'],['WHEEL','BARROW']]
 ]){
  const actions=[...setup,action,['go','W']]
  const r=replay(actions)
  assert.equal(r.issue?.code,'unavailable')
  assert.match(r.issue.detail,new RegExp('Step '+(setup.length+1)+' unavailable'))
  const again=replay(r.trace)
  assert.deepEqual(again.g.state.world.snapshot(),r.g.state.world.snapshot())
  assert.equal(again.g.state.pos,r.g.state.pos)
  assert.ok(!r.g.pending)
  for(const word of words)assert.ok(r.g.state.world.held(word))
  const mutation=replay(actions,{strict:false})
  assert.ifError(mutation.issue)
  assert.deepEqual(mutation.trace.at(-1),['go','W'])
  for(const word of words)assert.ok(mutation.g.state.world.held(word))
 }
})

test('railway audit rejects arrivals without a way back or with a different projected location',()=>{
 const s=checkpoint('lighthouse')
 checkTown(s)
 delete s.returnStop
 assert.throws(()=>checkTown(s),{code:'one-way'})
 const other=checkpoint('rocks')
 other.room='coast'
 assert.throws(()=>checkTown(other),{code:'wrong-train'})
})
