import test from 'node:test'
import assert from 'node:assert/strict'

test('quiet scenes stay quiet through input, music toggles and tab changes',async t=>{
 const listeners={}
 const track={paused:true,pause(){this.paused=true},async play(){this.paused=false}}
 const toggle={contains:()=>false,setAttribute(){}}
 const previous=globalThis.document
 t.after(()=>{globalThis.document=previous})
 globalThis.document={
  querySelector:q=>({'#soundtrack':track,'#music':toggle})[q],
  addEventListener:(key,fn)=>{listeners[key]=fn}
 }
 const {weddingSound}=await import('./wedding-sound.js')
 listeners.click({})
 assert.equal(track.paused,false)
 weddingSound('quiet')
 assert.ok(track.paused)
 listeners.keydown({})
 toggle.onclick()
 toggle.onclick()
 listeners.visibilitychange()
 assert.ok(track.paused)
 weddingSound('station')
 assert.ok(track.paused)
 weddingSound('reset')
 assert.equal(track.paused,false)
})
