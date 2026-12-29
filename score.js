import {chamber} from './chamber.js'
import {renderInto,sampleRate} from './synth.js'
import {patches,playNote} from './instruments.js'

export const voices=Object.keys(patches)
const integer=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
export function validateScore(score){
 if(score?.version!==1||typeof score.title!=='string'||!score.title.trim()||score.title.length>100)
  throw Error('Expected a version 1 score with a title')
 if(!Number.isFinite(score.bpm)||score.bpm<30||score.bpm>300||
  !integer(score.meter,1,12)||!integer(score.division,1,8)||!integer(score.bars,1,512))
  throw Error('Invalid tempo, meter, division or bar count')
 const steps=score.bars*score.meter*score.division
 if(steps*stepSeconds(score)>600)throw Error('Score exceeds 10 minutes')
 if(!Array.isArray(score.tracks)||!integer(score.tracks.length,1,12))
  throw Error('Expected between 1 and 12 tracks')
 for(const [index,track] of score.tracks.entries()){
  if(!voices.includes(track?.voice)||!Number.isFinite(track.gain)||track.gain<0||track.gain>2||
   !Array.isArray(track.notes)||track.notes.length>steps)
   throw Error('Invalid instrument, gain or note list on track '+(index+1))
  let end=0
  for(const [i,note] of track.notes.entries()){
   if(!Array.isArray(note)||note.length!==4||!integer(note[0],end,steps-1)||
    !integer(note[1],24,92)||!integer(note[2],1,steps-note[0])||!integer(note[3],1,127))
    throw Error('Invalid or overlapping note '+(i+1)+' on track '+(index+1))
   end=note[0]+note[2]
  }
 }
 return score
}

export const stepSeconds=score=>60/score.bpm/score.division
export const scoreSeconds=score=>score.bars*score.meter*60/score.bpm

// Render individual tracks for cheap mixing and solo previews in the studio.
function renderTrack(score,index,data=new Float32Array(Math.round(scoreSeconds(score)*sampleRate))){
 const track=score.tracks[index],step=stepSeconds(score)
 renderInto(data,rack=>{
  for(const [start,midi,length,velocity] of track.notes)
   playNote(rack,track.voice,start*step,midi,length*step,velocity)
 },{loop:true})
 return data
}

export function renderScore(score,sound){
 validateScore(score)
 const mix=new Float32Array(2*Math.round(scoreSeconds(score)*sampleRate))
 const scratch=sound?null:new Float32Array(mix.length/2)
 for(const [index,{gain,voice}] of score.tracks.entries()){
  if(!gain)continue
  const samples=sound?sound(score,index):renderTrack(score,index,scratch.fill(0))
  const pan=patches[voice].pan
  const l=Math.sqrt(1-pan)*gain,r=Math.sqrt(1+pan)*gain
  for(let i=0;i<samples.length;i++){
   mix[2*i]+=samples[i]*l
   mix[2*i+1]+=samples[i]*r
  }
 }
 chamber(mix)
 return mix
}

// The editor changes a note or mixer control at a time. A gain change
// doesn't alter the oscillator output. Reuse tracks, never the final mix
// (the worker transfers ownership of that buffer to the audio context).
export function mixer(limit=64*1024*1024){
 const cache=new Map()
 let bytes=0
 function samples(score,index){
  const {voice,notes}=score.tracks[index]
  const key=JSON.stringify([score.bpm,score.division,score.meter,score.bars,voice,notes])
  if(cache.has(key)){
   const hit=cache.get(key)
   cache.delete(key)
   cache.set(key,hit)
   return hit
  }
  const track=renderTrack(score,index)
  if(track.byteLength>limit)return track
  while(bytes+track.byteLength>limit){
   const first=cache.keys().next().value
   bytes-=cache.get(first).byteLength
   cache.delete(first)
  }
  cache.set(key,track)
  bytes+=track.byteLength
  return track
 }
 return score=>renderScore(score,samples)
}
