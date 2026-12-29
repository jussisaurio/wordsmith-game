import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {renderScore,validateScore,scoreSeconds,voices,timeAt,stepAt,mixer} from '../score.js'
import {wave} from './wave.js'
import {sampleRate} from '../synth.js'
import {changeNote,history,noteAt,pitchName} from './notes.js'

const demo=(voice='harp')=>({
 version:1,title:'Study',bpm:120,meter:3,bars:1,division:2,
 tracks:[{voice,gain:.5,notes:[[0,60,2,100],[4,64,1,80]]}]
})
test('bundled scores are audible with headroom and the village matches the recording length',()=>{
 for(const id of ['village','canal','station','ferry','breakwater','negative']){
  const score=JSON.parse(readFileSync(new URL(id+'.json',import.meta.url)))
  const data=renderScore(score)
  if(id==='village')assert.equal(data.length,2*124.8*sampleRate)
  assert.ok(Math.abs(scoreSeconds(score)-data.length/2/sampleRate)<1/sampleRate)
  let peak=0,sum=0
  for(const sample of data){
   peak=Math.max(peak,Math.abs(sample))
   sum+=sample*sample
  }
  assert.ok(peak<.5&&Math.sqrt(sum/data.length)>.005,id)
 }
})
test('each instrument renders deterministic, finite stereo samples and responds to gain',()=>{
 for(const voice of voices){
  const score=demo(voice),data=renderScore(score)
  assert.ok(data.every(Number.isFinite))
  assert.ok(data.some(x=>x>.001))
  assert.deepEqual(renderScore(score),data)
  score.tracks[0].gain=0
  assert.ok(renderScore(score).every(x=>x===0))
 }
})
test('edits never overwrite neighbours and history keeps the last valid score',()=>{
 const first=demo(),stack=history(first)
 assert.equal(pitchName(60),'C4')
 assert.equal(noteAt(first.tracks[0].notes,1),0)
 assert.equal(noteAt(first.tracks[0].notes,2),-1)
 const next=changeNote(first,0,-1,[2,62,2,90])
 stack.commit(next)
 assert.throws(()=>changeNote(next,0,1,[2,62,3,90]),/overlapping/)
 assert.equal(first.tracks[0].notes.length,2)
 stack.undo()
 assert.equal(stack.score,first)
 stack.redo()
 assert.equal(stack.score,next)
 stack.undo()
 stack.commit(changeNote(first,0,1,null))
 assert.equal(stack.score.tracks[0].notes.length,1)
 assert.equal(stack.canRedo,false)
})
test('malformed durations, instruments, pitches, velocities and tempos fail before allocating PCM',()=>{
 for(const kv of [{version:2},{bpm:0},{bpm:Infinity},{bars:10000},{division:0},{meter:1.5},{tracks:[]}]){
  assert.throws(()=>renderScore({...demo(),...kv}))
 }
 for(const voice of ['constructor','__proto__','piano'])assert.throws(()=>validateScore(demo(voice)))
 for(const note of [[1,60,0,90],[1,60,1,130],[2,100,1,80],[4,60,3,90],[-1,60,1,80]]){
  assert.throws(()=>changeNote(demo(),0,0,note))
 }
})
test('WAV export matches PCM timing and clips out-of-range values without wrapping',()=>{
 const bytes=wave([-2,0,.5,2])
 const view=new DataView(bytes.buffer)
 assert.equal(new TextDecoder().decode(bytes.subarray(0,4)),'RIFF')
 assert.equal(view.getUint32(4,true),bytes.length-8)
 assert.equal(view.getUint16(22,true),2)
 assert.equal(view.getUint32(24,true),sampleRate)
 assert.equal(view.getUint32(28,true),4*sampleRate)
 assert.equal(view.getUint16(32,true),4)
 assert.throws(()=>wave([1]),/stereo/)
 assert.equal(view.getUint32(40,true),8)
 assert.deepEqual([44,46,48,50].map(i=>view.getInt16(i,true)),[-32767,0,16384,32767])
})

test('warm mixes match a clean render after changes and after transferring the preview buffer',async()=>{
 for(const budget of [0,150000,10000000]){
  const render=mixer(budget)
  const score=demo()
  score.tracks.push(demo('lute').tracks[0])
  for(const edit of [
   ()=>{},()=>score.tracks[0].gain=0,()=>score.tracks[1].gain=.82,
   ()=>score.tracks[1].notes[1][1]++,()=>score.tracks[1].voice='bell',
   ()=>score.tracks[0].gain=1,()=>score.tracks.reverse(),()=>score.bpm=121
  ]){
   edit()
   const pcm=render(score)
   assert.deepEqual(pcm,renderScore(score))
   structuredClone(pcm,{transfer:[pcm.buffer]})
   assert.equal(pcm.byteLength,0)
  }
 }
})

test('pitch scoops, pan and tempo echo change only the requested mix',()=>{
 const score=demo('square'),render=mixer()
 const plain=render(score).slice()
 const lane=score.tracks[0]
 lane.notes[0].push(-200)
 const scooped=render(score)
 assert.notDeepEqual(scooped,plain)
 assert.deepEqual(scooped,renderScore(score))
 lane.pan=-.6
 lane.echo=.42
 score.echoBeats=.75
 const echoed=render(score)
 assert.notDeepEqual(echoed,scooped)
 assert.deepEqual(echoed,renderScore(score))
 for(const props of [{pan:2},{echo:NaN},{echo:-.2},{notes:[[0,60,1,120,1201]]}]){
  assert.throws(()=>validateScore({...score,tracks:[{...lane,...props}]}))
 }
 assert.throws(()=>validateScore({...score,echoBeats:0}))
})

test('a changing grid stays reversible for the renderer, transport and editor',()=>{
 const score=demo('square'),render=mixer()
 const initial=render(score).slice()
 score.tempo=[[1,60],[4,120]]
 assert.equal(timeAt(score,2),.75)
 assert.equal(scoreSeconds(score),2.25)
 for(let s=0;s<=6;s+=.125)assert.equal(stepAt(score,timeAt(score,s)),s)
 const slower=render(score)
 assert.equal(slower.length,2*2.25*sampleRate)
 assert.notDeepEqual(initial,slower)
 score.tempo=[[2,60],[5,120]]
 assert.equal(scoreSeconds(score),2.25)
 assert.deepEqual(render(score),renderScore(score))
 for(const tempo of [false,[[2,0]],[[1,180],[1,160]],[[6,180]],[[1,NaN]]])
  assert.throws(()=>validateScore({...score,tempo}))
})
