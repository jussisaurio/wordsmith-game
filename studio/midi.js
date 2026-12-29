import {patches} from '../instruments.js'
import {validateScore} from '../score.js'

// General MIDI program numbers are zero-based in the file. The synthesized
// patches themselves stay in the WAV. MIDI preserves the editable performance.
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
 const changes=[]
 let last=0
 for(const [step,bpm] of score.tempo??[]){
  changes.push(...variable(step*tick-last),255,81,3,...u32(Math.round(60000000/bpm)).slice(1))
  last=step*tick
 }
 const tracks=[track([
  ...name(score.title),0,255,81,3,...u32(us).slice(1),
  0,255,88,4,score.meter,2,24,8,...changes,...end(total-last)
 ])]
 for(const [i,{notes,gain,voice}] of score.tracks.entries()){
  if(!gain)continue
  // Channel 10 is reserved for drums.
  const drums=patches[voice].drums
  const ch=drums?9:i<9?i:i+1
  const events=[...name(voice)]
  if(!drums)events.push(0,192+ch,patches[voice].program)
  if(!drums&&notes.some(n=>n[4])){
   // RPN 0 sets the pitch wheel to one octave.
   for(const [cc,value] of [[101,0],[100,0],[6,12],[38,0],[101,127],[100,127]])
    events.push(0,176+ch,cc,value)
  }
  let time=0
  for(const [start,pitch,len,velocity,bend] of notes){
   const attack=Math.max(1,Math.min(127,Math.round(velocity*gain)))
   let wait=start*tick-time
   const wheel=cents=>{
    const value=Math.min(16383,8192+Math.round(8192*cents/1200))
    events.push(...variable(wait),224+ch,value&127,value>>7)
    wait=0
   }
   if(!drums&&bend)wheel(bend)
   events.push(...variable(wait),144+ch,pitch,attack)
   let elapsed=0
   if(!drums&&bend){
    const glide=Math.min(.64*len*tick,.092*score.bpm*ppq/60)
    for(let i=1;i<=12;i++){
     const target=Math.round(glide*i/12)
     wait=target-elapsed
     wheel(bend*(1-i/12)**2)
     elapsed=target
    }
   }
   events.push(...variable(len*tick-elapsed),128+ch,pitch,0)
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
