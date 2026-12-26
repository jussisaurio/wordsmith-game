import {setScore} from './town-music.js'

const rate=24000
let context,waltz,loop,began,offset=0
const effects=new Set()
function unlock(){
 if(!globalThis.AudioContext)return
 try{
  context??=new AudioContext()
  if(context.state==='suspended')context.resume().catch(()=>{})
  return context
 }catch{return}
}

function synth(seconds,compose){
 const buffer=context.createBuffer(1,Math.ceil(seconds*rate),rate)
 const data=buffer.getChannelData(0)
 function layer(start,length,sample){
  const at=Math.round(rate*start),n=Math.round(rate*length)
  for(let i=0;i<n;i++)data[(at+i)%data.length]+=sample(i/rate,i/n)
 }
 function strike(start,hz,length,level,partial=2.01){
  layer(start,length,(t,u)=>{
   const a=t*hz*Math.PI*2
   return level*Math.min(1,t*180)*(1-u)**3*(Math.sin(a)+.32*(1-u)**2*Math.sin(a*partial))
  })
 }
 function snap(start,level,length){
  let low=0
  layer(start,length,(_,u)=>{
   const x=Math.random()*2-1
   low+=.35*(x-low)
   return level*(x-low)*(1-u)**4
  })
 }
 compose(strike,snap,layer)
 return buffer
}

// A little hand-cranked waltz. Delayed notes ring over the loop boundary.
function composeWaltz(){
 const bars=[
  [50,57,66,74,78,81],[49,57,64,80,76,73],
  [47,54,62,74,78,76],[45,55,61,73,69,69],
  [43,55,59,71,74,78],[42,57,62,76,74,69],
  [40,55,59,67,71,74],[45,55,61,73,76,81]
 ]
 const beat=.49
 return synth(bars.length*3*beat,note=>{
  for(const [i,[bass,a,b,...melody]] of bars.entries()){
   const start=i*3*beat,hz=n=>440*2**((n-69)/12)
   note(start,hz(bass),1.4,.046)
   for(let j=0;j<3;j++){
    const t=start+beat*j
    if(j){
     note(t,hz(a),.64,.021)
     note(t+.03,hz(b),.66,.018)
    }
    note(t,hz(melody[j]),1.42,.042,3.98)
    note(t+.17,hz(melody[j])*.998,1.3,.009)
   }
  }
 })
}
function stopMusic(){
 if(!loop)return
 offset=(offset+context.currentTime-began)%waltz.duration
 loop.stop()
 loop=null
}
function music(play){
 if(!play)return stopMusic()
 if(!unlock()||loop)return
 waltz??=composeWaltz()
 loop=context.createBufferSource()
 loop.buffer=waltz
 loop.loop=true
 loop.connect(context.destination)
 began=context.currentTime
 loop.start(began,offset)
}
function sound(buffer){
 const source=context.createBufferSource()
 source.buffer=buffer
 source.connect(context.destination)
 effects.add(source)
 source.onended=()=>effects.delete(source)
 source.start()
}
function silence(){
 for(const effect of effects)effect.stop()
 effects.clear()
}
if(globalThis.AudioContext&&globalThis.document?.addEventListener){
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 document.querySelector('#effects')?.addEventListener?.('click',silence)
}
// The station repeats the first few notes of the wedding at half speed.
function stationScore(){
 let source
 return play=>{
  if(!play){source?.stop();source=null;return}
  if(!unlock()||source)return
  source=context.createBufferSource()
  source.buffer=synth(16,(note,snap,layer)=>{
   for(const [i,hz] of [370,440,554,392,440,554].entries()){
    const at=i*.98
    note(at,hz/2,4.6,.035);note(at+.28,hz/2,3.8,.013)
   }
   for(const at of [0,8]){
    note(at,73.42,8,.048);note(at,110,7,.019)
    layer(at,6,(t,u)=>Math.sin(Math.PI*u)**2*(Math.random()-.5)*.009)
   }
  })
  source.loop=true;source.connect(context.destination);source.start()
 }
}
const cues={
 rush:()=>synth(4,(note,snap,layer)=>{
  // Acceleration of the sprockets dissolves into a distant train whistle.
  let low=0
  layer(0,3.98,(t,u)=>{
   low+=.18*(Math.random()*2-1-low)
   return Math.sin(Math.PI*u)**2*(.22*low+.054*Math.sin(6.283*(46*t+12*t*t)))
  })
  for(let i=0;i<36;i++){
   const at=.12+2.94*(1-(1-i/36)**1.85)
   snap(at,.074,.035);note(at,220+i*12,.09,.019)
  }
  for(const hz of [294,370,441]){
   layer(2.4,1.56,(t,u)=>.029*Math.sin(Math.PI*u)**2*Math.sin(6.283*(hz*t-4*t*t)))
  }
 }),
 knock:()=>synth(2.4,(note,snap)=>{
  for(const t of [.38,.83,1.66]){
   snap(t,.22,.07);note(t,115,.26,.27);note(t,513,.35,.08);note(t+.11,115,.26,.04)
  }
 }),
 wind:()=>synth(1.7,(note,snap)=>{
  for(let i=0;i<18;i++){
   const t=.1+.026*i+.0017*i*i
   snap(t,.23,.03);note(t,990-21*i,.045,.086)
  }
  snap(1.18,.34,.06);note(1.19,184,.24,.14)
 }),
 applause:()=>synth(2.1,(note,snap)=>{
  for(let i=0;i<80;i++){
   const t=Math.random()*1.94,v=(.08+.11*Math.random())*Math.min(1,(2-t)*1.6)
   snap(t,v,.082)
   snap(t+.009,v*.52,.056)
   note(t,710+Math.random()*580,.039,v*.64)
  }
 }),
 flash:()=>synth(.32,(note,snap)=>{
  for(const t of [0,.084]){
   snap(t,.42,.074)
   note(t,850-t*4600,.095,.17)
   note(t+.018,1370,.052,.09)
  }
 })
}
export function weddingSound(cue){
 if(cue==='station'){silence();setScore(stationScore());return}
 if(cue==='darkroom'){setScore(()=>{});return}
 if(cue==='end'||cue==='reset'){
  silence()
  setScore(null)
  return
 }
 if(cue==='start'){
  offset=0
  unlock()
  setScore(music)
  return
 }
 if(cue==='pause'||cue==='flash'){
  const rewind=cue==='flash'&&loop&&context.state==='running'
  // Keep the town track paused through the silence, even on input.
  setScore(()=>{})
  if(rewind){
   const data=waltz.getChannelData(0)
   sound(synth(.58,(_,__,layer)=>layer(0,.58,(t,u)=>
    data[(data.length+Math.floor(rate*(offset-t*(1+u))))%data.length]*(1-u*u)*1.8)))
  }
 }
 if(cue==='applause')setScore(music)
 if(!Object.hasOwn(cues,cue)||globalThis.document?.hidden||
   globalThis.document?.querySelector('#effects')?.getAttribute?.('aria-pressed')==='false')return
 // Don't queue a burst of stale effects for the first tap on a direct link.
 if(unlock()?.state==='running')sound(cues[cue]())
}
