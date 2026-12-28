import {hz,renderInto,sampleRate} from './synth.js'

const tau=2*Math.PI
const instruments={
 bell({strike},t,f,d,v){
  strike(t,f,d+.7,v,3.98)
  strike(t+.012,f*.997,d+.48,v*.18,2.01)
 },
 harp({strike},t,f,d,v){
  strike(t,f,d+.34,v,2.002)
  strike(t,f*2,.18,v*.14)
 },
 bass({layer},t,f,d,v){
  layer(t,d+.09,(s,u)=>{
   const a=s*f*tau
   return v*Math.min(1,s*75,(1-u)*7)*(.77-.31*u)*
    (Math.sin(a)+.32*Math.sin(2*a)+.19*(1-u)**3*Math.sin(3*a))
  })
 },
 lute({layer},t,f,d,v){
  layer(t,d+.39,(s,u)=>{
   const a=s*f*tau+.0003*f*Math.sin(s*5*tau)*Math.min(1,s*2)
   const string=Math.sin(a)+.21*Math.sin(a*2.002)+.14*Math.sin(a*2.996)+.07*Math.sin(a*4.011)
   return v*Math.min(1,s*280)*(1-u)**1.55*(.9*string+.15*Math.sin(a*.996))
  })
 },
 flute({layer},t,f,d,v){
  layer(t,d+.075,(s,u)=>{
   const a=s*f*tau+.00065*f*Math.sin(s*5.2*tau)*Math.min(1,s*3)
   const breath=Math.min(1,s*16,(1-u)*5)*(.82+.07*Math.sin(17*s))
   return breath*v*(Math.sin(a)+.14*Math.sin(2*a)+.055*Math.sin(3*a))
  })
 },
 reeds({layer},t,f,d,v){
  layer(t,d+.125,(s,u)=>{
   const a=s*f*tau
   return v*Math.min(1,s*12,(1-u)*5)*(.85-.25*u)*
    (.61*Math.sin(a)+.34*Math.sin(a*1.003)+.21*Math.sin(3*a)+.09*Math.sin(2*a))
  })
 },
 marimba({tone},t,f,d,v){
  tone(t,d+.21,f,v,f,.004)
  tone(t,.09,f*4,.26*v,f*4,.002)
 }
}
export const voices=Object.keys(instruments)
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
function renderTrack(score,index){
 const data=new Float32Array(Math.round(scoreSeconds(score)*sampleRate))
 const track=score.tracks[index],step=stepSeconds(score)
 renderInto(data,rack=>{
  for(const [start,midi,length,velocity] of track.notes)
   instruments[track.voice](rack,start*step,hz(midi),length*step,velocity/127*.065)
 },{loop:true})
 return data
}

export function renderScore(score,sound=renderTrack){
 validateScore(score)
 const mix=new Float32Array(Math.round(scoreSeconds(score)*sampleRate))
 for(const [index,{gain}] of score.tracks.entries()){
  if(!gain)continue
  const samples=sound(score,index)
  for(let i=0;i<samples.length;i++)mix[i]+=samples[i]*gain
 }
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
