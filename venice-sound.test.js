import test from 'node:test'
import assert from 'node:assert/strict'

test('the crossing, wreck and lagoon replace the village track through pauses, mutes and skips',async t=>{
 const listeners={},playing=new Set()
 const track={paused:true,pause(){this.paused=true},async play(){this.paused=false}}
 const toggle={contains:()=>false,setAttribute(){}}
 let effects=true
 const controls={'#soundtrack':track,'#music':toggle,'#effects':{getAttribute:()=>String(effects)}}
 const previous={document:globalThis.document,AudioContext:globalThis.AudioContext}
 t.after(()=>Object.assign(globalThis,previous))
 globalThis.document={
  querySelector:q=>controls[q],
  addEventListener:(key,handler)=>{listeners[key]=handler}
 }
 globalThis.AudioContext=class{
  createBuffer(_,n,rate){
   const data=new Float32Array(n)
   return {getChannelData:()=>data,rate}
  }
  createBufferSource(){
   return {connect(){},start(_,offset){this.offset=offset;playing.add(this)},stop(){playing.delete(this)}}
  }
 }
 const {veniceScore}=await import('./venice-sound.js')
 listeners.click({})
 assert.equal(track.paused,false)
 for(const [scene,duration] of [['crossing',3.5],['tower',1.3]]){
  veniceScore(scene,{beat:{duration},time:0})
  assert.ok(track.paused)
  assert.equal(playing.size,2)
 }
 const film={duration:14,elapsed:0}
 veniceScore('wreck',film)
 assert.equal(playing.size,2)
 function rms(start,end){
  let energy=0
  for(const {buffer} of playing){
   const data=buffer.getChannelData(0)
   for(let i=Math.round(start*buffer.rate);i<Math.round(end*buffer.rate);i++){
    energy+=data[i]**2/(buffer.rate*(end-start))
   }
  }
  return Math.sqrt(energy)
 }
 const storm=rms(3,5)
 assert.ok(storm>.02)
 assert.ok(rms(5.85,6.8)<storm/8)
 assert.ok(rms(11.6,11.86)>storm)
 assert.ok(rms(13.7,14)<storm/8)
 film.elapsed=5.8
 document.hidden=true
 listeners.visibilitychange()
 assert.equal(playing.size,0)
 document.hidden=false
 listeners.visibilitychange()
 assert.equal(playing.size,2)
 for(const source of playing)assert.equal(source.offset,film.elapsed)
 toggle.onclick()
 assert.equal(playing.size,1)
 assert.ok(rms(11.6,11.86)>storm)
 effects=false
 listeners.click({})
 assert.equal(playing.size,0)
 toggle.onclick()
 assert.equal(playing.size,1)
 veniceScore('lagoon')
 assert.equal(playing.size,0)
 effects=true
 listeners.click({})
 listeners.keydown({})
 assert.equal(playing.size,1)
 assert.ok([...playing][0].loop)
 assert.ok(rms(0,14)>0&&rms(0,14)<storm/8)
 assert.ok(track.paused)
})
