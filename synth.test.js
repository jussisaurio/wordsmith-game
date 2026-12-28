import test from 'node:test'
import assert from 'node:assert/strict'
import {renderInto,hz,sampleRate} from './synth.js'

test('one shots crop tails and looped notes ring across the seam',()=>{
 const play=({layer})=>layer(2/sampleRate,3/sampleRate,(_,u)=>Math.round(1+u*3))
 for(const loop of [false,true]){
  const pcm=new Float32Array(4)
  renderInto(pcm,play,{loop})
  assert.deepEqual([...pcm],[loop?3:0,0,1,2])
 }
 assert.equal(hz(69),440)
})

test('the wedding, flash rewind, station and camera sounds all render finite, audible PCM',async t=>{
 const old={document:globalThis.document,AudioContext:globalThis.AudioContext}
 t.after(()=>Object.assign(globalThis,old))
 const buffers=[]
 globalThis.AudioContext=class{
  currentTime=0
  state='running'
  createBuffer(_,n,rate){
   const data=new Float32Array(n)
   return {getChannelData:()=>data,duration:n/rate}
  }
  createBufferSource(){
   return {connect(){},stop(){},start(){buffers.push(this.buffer.getChannelData(0))}}
  }
 }
 const track={pause(){},play(){return Promise.resolve()}}
 const listeners={}
 globalThis.document={
  querySelector:q=>({'#soundtrack':track,'#music':{contains:()=>false}})[q],
  addEventListener:(key,handler)=>(listeners[key]??=[]).push(handler)
 }
 const {weddingSound}=await import('./wedding-sound.js')
 for(const fn of listeners.click)fn({})
 for(const cue of ['start','flash','wind','rush','applause','station'])weddingSound(cue)
 assert.deepEqual(buffers.map(pcm=>pcm.length/sampleRate),[11.76,.58,.32,1.7,4,11.76,2.1,16])
 for(const data of buffers){
  assert.ok(data.every(Number.isFinite))
  assert.ok(data.some(x=>Math.abs(x)>.01))
 }
})
