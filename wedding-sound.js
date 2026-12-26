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
const cues={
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
 }),
 rattle:()=>synth(1,(note,snap)=>{
  for(const t of [0,.066,.094,.36,.405,.48]){
   const f=1380+Math.random()*510
   snap(t,.08,.048)
   note(t,f,.35,.081,2.46)
   note(t,f*.723,.49,.054,3.14)
  }
 })
}
export function weddingSound(cue){
 if(cue==='end'||cue==='reset'){
  silence()
  setScore(null,cue==='end'?2**(-1/12):1)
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
