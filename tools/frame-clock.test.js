import test from 'node:test'
import assert from 'node:assert/strict'
import {frameClock} from './frame-clock.js'

test('fixed simulation lands on every fractional frame and input boundary',()=>{
 for(const rate of [10,24,30,59,60,90,120,144,240]){
  const tick=frameClock(rate)
  for(const ms of [0,1,16,55,100,400,3811]){
   const count=Math.ceil(ms*rate/1000)
   assert.deepEqual([...tick(ms)],Array.from({length:count},(_,i)=>i===count-1?ms:(i+1)*1000/rate))
  }
 }
})
test('repeatable stutters survive across commands without extending deadlines',()=>{
 const run=()=>{
  const tick=frameClock(60,true)
  return Array.from({length:50},()=>[...tick(100)])
 }
 const samples=run()
 assert.deepEqual(samples,run())
 assert.ok(samples.some(s=>s.length<5))
 assert.ok(samples.some(s=>s.length===6))
 for(const s of samples){
  assert.equal(s.at(-1),100)
  assert.ok(s.every((t,i)=>t>(s[i-1]??0)))
 }
})
