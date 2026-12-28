import {validateScore} from '../score.js'

// General MIDI program numbers are zero-based in the file. The synthesized
// patches themselves stay in the WAV. MIDI preserves the editable performance.
const patches={harp:46,bass:32,lute:24,flute:73,bell:10,reeds:71,marimba:12}
// Divisible by every supported grid division, including 5 and 7.
const ppq=840
const u16=n=>[n>>8,n&255]
const u32=n=>[...u16(n>>>16),...u16(n&65535)]
function variable(n){
 const bytes=[n&127]
 while(n>>>=7)bytes.unshift(128|(n&127))
 return bytes
}
function name(text){
 const bytes=new TextEncoder().encode(text)
 return [0,255,3,...variable(bytes.length),...bytes]
}
const end=delta=>[...variable(delta),255,47,0]
function track(events){
 // An entire 512-bar voice can exceed the JS argument count limit.
 return Uint8Array.from([77,84,114,107,...u32(events.length),...events])
}
export function midi(score){
 validateScore(score)
 const tick=ppq/score.division
 const total=score.meter*score.bars*ppq
 const us=Math.round(60000000/score.bpm)
 const tracks=[track([
  ...name(score.title),0,255,81,3,...u32(us).slice(1),
  0,255,88,4,score.meter,2,24,8,...end(total)
 ])]
 for(const [i,{notes,gain,voice}] of score.tracks.entries()){
  if(!gain)continue
  // Channel 10 is reserved for drums.
  const ch=i<9?i:i+1
  const events=[...name(voice),0,192+ch,patches[voice]]
  let time=0
  for(const [start,pitch,len,velocity] of notes){
   const attack=Math.max(1,Math.min(127,Math.round(velocity*gain)))
   events.push(...variable(start*tick-time),144+ch,pitch,attack,
    ...variable(len*tick),128+ch,pitch,0)
   time=(start+len)*tick
  }
  events.push(...end(total-time))
  tracks.push(track(events))
 }
 const output=new Uint8Array(14+tracks.reduce((sum,row)=>sum+row.length,0))
 output.set([77,84,104,100,0,0,0,6,0,1,...u16(tracks.length),...u16(ppq)])
 let at=14
 for(const block of tracks){output.set(block,at);at+=block.length}
 return output
}
