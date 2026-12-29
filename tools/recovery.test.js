import test from 'node:test'
import assert from 'node:assert/strict'
import {audit,plan,reproduce,recover} from './recovery.js'

test('a budget cutoff reports an open question and a larger search can supply a playable finish',()=>{
 const [row]=audit('village0',{depth:0,limit:1})
 assert.ok(row.blocked)
 assert.equal(row.solution,undefined)
 assert.deepEqual(reproduce(row,0).blocked,row.blocked)
 const recovered=reproduce(row,2)
 assert.ok(recovered.repairs>0)
 assert.equal(reproduce({...row,...recovered}).win,recovered.solution.length)
 assert.throws(()=>reproduce({...row,code:row.start}),/Detour changed/)
 assert.throws(()=>reproduce({...row,solution:recovered.solution.slice(0,-1)}),/no longer finishes/)
})

test('the first two chapters require reaching their own endings after reload',()=>{
 for(const route of ['village0','ship']){
  const rows=audit(route,{limit:8})
  const drop=rows.find(row=>row.detour[0][0]==='use')
  assert.ok(drop)
  const {open}=plan(route),player=open(drop.code)
  assert.ok(drop.solution.length>drop.repairs)
  for(const action of drop.solution)assert.ok(player.act(action))
  assert.ok(route==='ship'?player.s.departed:player.s.ending)
 }
})

test('resuming a chained detour can require opening a new compound before restoring a second one',()=>{
 const {open,actions}=plan('voyage')
 const g=open()
 const index=actions.findIndex(([verb,word])=>verb==='split'&&word==='QUICKSILVER')
 assert.ok(index>0)
 for(const action of actions.slice(0,index))assert.ok(g.act(action))
 const original=open(g.save())
 const edits=[['split','QUICKSILVER'],['join','BOTTLE','QUICK','QUICK BOTTLE']]
 for(const action of edits)assert.ok(g.act(action))
 const code=g.save()
 const result=recover(open,code,original,edits[0],actions.slice(index),2)
 assert.ok(result.solution)
 const saved=open(code)
 for(const action of result.solution)assert.ok(saved.act(action))
 assert.ok(saved.won())
 assert.equal(saved.s.flags.landed,true)
 assert.equal(saved.s.flags.repaired,true)
})

test('on-site changes are replayed from the saved room instead of using undo',()=>{
 const rows=audit('voyage',{limit:8})
 const held=rows.find(row=>row.detour[0][0]==='hold'&&row.repairs)
 assert.ok(held)
 assert.equal(reproduce(held).win,held.solution.length)
 assert.equal(held.solution.some(([op])=>op==='undo'),false)
})

test('recovery considers a split part on the floor, including when its partner was used again',()=>{
 const {open,actions}=plan('village6')
 const index=actions.findIndex(([op,word])=>op==='use'&&word==='PANCAKE')
 assert.ok(index>0)
 const original=open()
 for(const step of actions.slice(0,index))assert.ok(original.act(step))
 const g=open(original.save())
 assert.ok(g.act(['split','PANCAKE']))
 assert.ok(g.act(['pair','BED','PAN','Join']))
 const row=recover(open,g.save(),original,['split','PANCAKE'],actions.slice(index),2)
 assert.ok(row.solution)
 const trial=open(g.save())
 for(const step of row.solution)assert.ok(trial.act(step))
 assert.ok(trial.won())
})
