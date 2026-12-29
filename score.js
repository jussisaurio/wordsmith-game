import {chamber,bounce} from './chamber.js'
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
 if(score.tempo!==undefined){
  if(!Array.isArray(score.tempo)||score.tempo.length>512)throw Error('Invalid tempo map')
  let previous=0
  for(const entry of score.tempo){
   if(!Array.isArray(entry)||entry.length!==2||!integer(entry[0],previous+1,steps-1)||
    !Number.isFinite(entry[1])||entry[1]<30||entry[1]>300)throw Error('Invalid tempo change')
   previous=entry[0]
  }
 }
 if(scoreSeconds(score)>600)throw Error('Score exceeds 10 minutes')
 if(score.echoBeats!==undefined&&(!Number.isFinite(score.echoBeats)||score.echoBeats<.0625||score.echoBeats>4))throw Error('Invalid delay')
 if(!Array.isArray(score.tracks)||!integer(score.tracks.length,1,12))
  throw Error('Expected between 1 and 12 tracks')
 for(const [index,track] of score.tracks.entries()){
  if(track?.echo!==undefined&&(!Number.isFinite(track.echo)||track.echo<0||track.echo>1))throw Error('Invalid send')
  if(track?.pan!==undefined&&(!Number.isFinite(track.pan)||Math.abs(track.pan)>1))throw Error("Invalid pan")
  if(!voices.includes(track?.voice)||!Number.isFinite(track.gain)||track.gain<0||track.gain>2||
   !Array.isArray(track.notes)||track.notes.length>steps)
   throw Error('Invalid instrument, gain or note list on track '+(index+1))
  let end=0
  for(const [i,note] of track.notes.entries()){
   if(!Array.isArray(note)||(note.length!==4&&(note.length!==5||!integer(note[4],-1200,1200)))||!integer(note[0],end,steps-1)||
    !integer(note[1],24,92)||!integer(note[2],1,steps-note[0])||!integer(note[3],1,127))
    throw Error('Invalid or overlapping note '+(i+1)+' on track '+(index+1))
   end=note[0]+note[2]
  }
 }
 return score
}

// Map both directions through the same tempo segments. A held note can
// cross a change, so its duration is the difference of the two endpoints.
function convert(score,value,reverse){
 let step=0,time=0,seconds=60/score.bpm/(score.division??1)
 for(const [at,bpm] of score.tempo??[]){
  const end=time+(at-step)*seconds
  if(value<(reverse?end:at))break
  time=end
  step=at
  seconds=60/bpm/score.division
 }
 return reverse?step+(value-time)/seconds:time+(value-step)*seconds
}
export const timeAt=(score,step)=>convert(score,step,false)
export const stepAt=(score,time)=>convert(score,time,true)
export const scoreSeconds=score=>timeAt(score,score.bars*score.meter*(score.division??1))

// Render individual tracks for cheap mixing and solo previews in the studio.
function renderTrack(score,index,data=new Float32Array(Math.round(scoreSeconds(score)*sampleRate))){
 const track=score.tracks[index]
 renderInto(data,rack=>{
  for(const [start,midi,length,velocity,bend] of track.notes){
   const at=timeAt(score,start)
   playNote(rack,track.voice,at,midi,timeAt(score,start+length)-at,velocity,bend)
  }
 },{loop:true})
 return data
}

export function renderScore(score,sound){
 validateScore(score)
 const mix=new Float32Array(2*Math.round(scoreSeconds(score)*sampleRate))
 const send=score.tracks.some(t=>t.echo&&t.gain)?new Float32Array(mix.length/2):null
 const scratch=sound?null:new Float32Array(mix.length/2)
 for(const [index,{gain,voice}] of score.tracks.entries()){
  if(!gain)continue
  const samples=sound?sound(score,index):renderTrack(score,index,scratch.fill(0))
  const pan=score.tracks[index].pan??patches[voice].pan
  const echo=score.tracks[index].echo
  if(echo)for(let i=0;i<samples.length;i++)send[i]+=samples[i]*echo*gain
  const l=Math.sqrt(1-pan)*gain,r=Math.sqrt(1+pan)*gain
  for(let i=0;i<samples.length;i++){
   mix[2*i]+=samples[i]*l
   mix[2*i+1]+=samples[i]*r
  }
 }
 if(send)bounce(mix,send,Math.round((score.echoBeats??.75)*60/score.bpm*sampleRate))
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
  const key=JSON.stringify([score.bpm,score.tempo,score.division,score.meter,score.bars,voice,notes])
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
