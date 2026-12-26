import {square} from '../town-world.js'
import {kitchen} from '../town-rules.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {checkTown,fuzzTown,replay} from './town-fuzz.js'
import {routeFor} from './town-paths.js'

test('every intended route completes and seeded mutations replay deterministically',()=>{
 const options={seed:4187,runs:8,steps:6}
 const report=fuzzTown(options)
 assert.equal(report.baselines,30)
 assert.deepEqual(report.findings,[])
 assert.deepEqual(fuzzTown(options),report)
 assert.ok(report.actions>Array.from({length:30},(_,i)=>routeFor(i).length).reduce((a,b)=>a+b))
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
