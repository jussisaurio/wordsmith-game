import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createFoley} from './town-foley.js'

test('action sounds generate finite distinct waveforms, respect mute and work without audio',t=>{
 const old=globalThis.AudioContext,played=[]
 t.after(()=>{if(old)globalThis.AudioContext=old;else delete globalThis.AudioContext})
 delete globalThis.AudioContext
 createFoley().play('take')
 globalThis.AudioContext=class {
  state='running'
  createBuffer(_,n){const a=new Float32Array(n);return {getChannelData:()=>a}}
  createBufferSource(){return {playbackRate:{},connect(){},disconnect(){},stop(){},
   start(){played.push(this.buffer.getChannelData(0));this.onended()}}}
 }
 const f=createFoley()
 f.unlock()
 const names='reject split join swing rustle shutter feast boing take place select unload travel mix crank mill bake wake finish honk needle unlock clap click'.split(' ')
 for(const name of names)f.play(name)
 assert.equal(played.length,names.length)
 for(const data of played){
  assert.ok(data.every(x=>Number.isFinite(x)&&Math.abs(x)<.5))
  assert.ok(data.some(x=>Math.abs(x)>.01))
 }
 assert.notDeepEqual(played[0],played[1])
 assert.notDeepEqual(played[1],played[2])
 f.mute(true)
 f.play('reject')
 assert.equal(played.length,names.length)
})
