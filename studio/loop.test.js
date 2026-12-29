import test from 'node:test'
import assert from 'node:assert/strict'
import {scoreTrack} from './loop.js'
import {mix} from '../town-mix.js'

test('a late score render respects silence, keeps the stereo channels and resumes in time',async t=>{
 const old=globalThis.Worker
 t.after(()=>{globalThis.Worker=old})
 const workers=[],plays=[],channels=[],volumes=[]
 globalThis.Worker=class {
  constructor(url,options){
   assert.match(url.pathname,/studio\/render.js$/)
   assert.equal(options.type,'module')
   workers.push(this)
  }
  postMessage(data){this.job=data}
  terminate(){this.done=true}
 }
 const context={
  currentTime:0,
  createGain(){return {connect(){},gain:{setTargetAtTime:v=>volumes.push(v)}}},
  createBuffer(count,length,rate){
   assert.deepEqual([count,length,rate],[2,2,24000])
   return {duration:10,copyToChannel(data,idx){channels[idx]=[...data]}}
  },
  createBufferSource(){return {connect(){},start(t,offset){plays.push({offset,loop:this.loop})},stop(){plays.at(-1).stopped=true}}}
 }
 const song={title:'Preview'},track=scoreTrack(song,()=>context)
 await track.play()
 await track.play()
 assert.equal(workers.length,1)
 assert.equal(workers[0].job.score,song)
 track.pause()
 workers[0].onmessage({data:{pcm:new Float32Array([1,2,3,4])}})
 assert.ok(workers[0].done)
 assert.deepEqual(channels,[[1,3],[2,4]])
 assert.equal(plays.length,0)
 await track.play()
 await track.play()
 track.volume=mix.duck
 assert.deepEqual(volumes,[mix.duck/mix.music])
 context.currentTime=23.5
 track.pause()
 track.pause()
 await track.play()
 assert.deepEqual(plays,[{loop:true,offset:0,stopped:true},{loop:true,offset:3.5}])
 assert.equal(workers.length,1)
})

test('a blocked worker or failed transfer can be retried on the next gesture',async t=>{
 const old=globalThis.Worker
 t.after(()=>{globalThis.Worker=old})
 let attempts=0,released=0
 globalThis.Worker=class {
  constructor(){if(++attempts===1)throw Error('blocked')}
  postMessage(){if(attempts===2)throw Error('transfer')}
  terminate(){released++}
 }
 const context={createGain:()=>({gain:{},connect(){}})}
 const track=scoreTrack({},()=>context)
 await assert.rejects(track.play(),/blocked/)
 assert.ok(track.paused)
 await assert.rejects(track.play(),/transfer/)
 assert.ok(track.paused)
 assert.equal(released,1)
 await track.play()
 assert.equal(attempts,3)
 assert.ok(!track.paused)
})
