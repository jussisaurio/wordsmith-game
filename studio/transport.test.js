import {test} from 'node:test'
import assert from 'node:assert/strict'
import {transport} from './transport.js'

test('rapid mixer edits skip obsolete work, ignore stale audio and resume only the newest score',t=>{
 const workers=[],updates=[]
 const oldWorker=globalThis.Worker,oldContext=globalThis.AudioContext
 t.after(()=>{
  globalThis.Worker=oldWorker
  globalThis.AudioContext=oldContext
 })
 globalThis.Worker=class {
  constructor(){workers.push(this)}
  messages=[]
  postMessage(data){this.messages.push(data)}
  done(id){this.onmessage({data:{id,pcm:new Float32Array([id,id])}})}
  terminate(){}
 }
 globalThis.AudioContext=class {
  currentTime=0
  createBuffer(){return {duration:2,copyToChannel(){}}}
  createBufferSource(){return {playbackRate:{},connect:g=>g,start(){},stop(){}}}
  createGain(){return {gain:{},connect(){}}}
  async resume(){}
 }
 const player=transport(()=>{},(...args)=>updates.push(args))
 const score={meter:4,bars:1,bpm:120,tracks:[{notes:[]}]}
 player.render(score)
 const [worker]=workers
 worker.done(1)
 player.play()
 player.seek(1)
 player.render(score)
 player.render(score)
 player.render({...score,bpm:60})
 assert.equal(workers.length,1)
 assert.equal(player.pcm,null)
 assert.deepEqual(worker.messages.map(m=>m.id),[1,2])
 worker.done(2)
 assert.equal(player.pcm,null)
 assert.deepEqual(worker.messages.map(m=>m.id),[1,2,4])
 worker.done(4)
 assert.equal(player.pcm[0],4)
 assert.equal(player.playing,true)
 assert.equal(player.position(),2)
 player.render(score,true)
 worker.done(5)
 assert.equal(player.playing,false)
 assert.equal(player.position(),0)
 player.render(score)
 worker.onerror({message:'Lost worker'})
 assert.deepEqual(updates.at(-1),['Lost worker',true])
 player.render(score)
 assert.equal(workers.length,2)
 workers[1].done(7)
 assert.equal(player.pcm[0],7)
})

test('album keeps time through a solo, restores the master immediately and discards late results',t=>{
 const workers=[]
 class Worker {
  constructor(){workers.push(this)}
  messages=[]
  postMessage(data){this.messages.push(data)}
  done(id){this.onmessage({data:{id,pcm:new Float32Array([id,id])}})}
  terminate(){}
 }
 const oldWorker=globalThis.Worker,oldContext=globalThis.AudioContext
 t.after(()=>{globalThis.Worker=oldWorker;globalThis.AudioContext=oldContext})
 globalThis.Worker=Worker
 globalThis.AudioContext=class{
  currentTime=0
  createBuffer(){return {duration:2,copyToChannel(){}}}
  createBufferSource(){return {playbackRate:{},connect:g=>g,start(){},stop(){}}}
  createGain(){return {gain:{},connect(){}}}
  async resume(){}
 }
 const states=[]
 const player=transport(()=>states.push(player.playing||player.pending),()=>{},{album:true})
 const full={meter:4,bars:1,bpm:120,tracks:[{notes:[]}]}
 player.render(full,true)
 const w=workers[0]
 player.play()
 assert.ok(player.pending)
 w.done(1)
 player.render({...full})
 player.unlock().currentTime=.7
 assert.equal(player.position(),.7)
 w.done(2)
 assert.equal(player.pcm[0],2)
 player.render(full)
 assert.equal(player.pcm[0],1)
 assert.equal(player.position(),.7)
 player.render({...full})
 player.render(full)
 assert.equal(w.messages.length,3)
 w.done(4)
 assert.equal(player.pcm[0],1)
 player.render({...full},true)
 player.play()
 w.onerror({message:'Lost worker'})
 assert.equal(states.at(-1),false)
 globalThis.Worker=class{constructor(){throw Error('Blocked')}}
 assert.doesNotThrow(()=>player.render(full,true))
 assert.equal(states.at(-1),false)
})
