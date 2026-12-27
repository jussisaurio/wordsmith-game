import {mix,foreground} from './town-mix.js'
// Each syllable slides between two vocal resonances. No words or recorded voices.
const voices={
 chef:[128,1.15],
 tess:[177,1.14],
 mike:[141,1.22],
 miller:[153,1],baker:[221,1.08],skipper:[125,.9],pip:[267,1.16],
 keeper:[199,1.02],groom:[167,1.08],gardener:[243,1.14],mate:[104,.84]
}
const vowels=[[730,1170],[400,1880],[360,880],[540,1450],[510,960],[420,2180]]
const rate=24000
function babble(ctx,id,text){
 const [pitch,tone]=voices[id]||[188,1]
 const count=Math.max(2,Math.min(10,Math.ceil(text.length/6)))
 const up=/[?!]$/.test(text.trim())
 const out=ctx.createBuffer(1,Math.ceil(rate*count*.25),rate)
 const data=out.getChannelData(0)
 let cursor=0
 for(let i=0;i<count;i++){
  const last=i===count-1
  const length=Math.floor(rate*(.09+Math.random()*.06+(last ? .05 : 0)))
  const [a,b]=vowels[Math.floor(Math.random()*vowels.length)]
  const base=pitch*(.91+.2*Math.random()+(i%3===0 ? .12 : 0))
  const bend=last?(up ? .26 : -.23):Math.random()*.36-.18
  // Excite both resonators with a soft periodic pulse and a little breath.
  let phase=0,lo=0,loPrev=0,hi=0,hiPrev=0
  for(let n=0;n<length;n++){
   const t=n/length
   const glide=Math.min(1,t*3.4)
   const f1=tone*(280+(a-280)*glide)
   const f2=tone*(1250+(b-1250)*glide)
   phase+=base*(.94+.14*Math.sin(Math.PI*t)+t*bend)/rate
   const pulse=phase>=1?1:0
   phase-=pulse
   const air=(Math.random()-.5)*(.02+.14*(1-glide)**4)
   const low=pulse+air+1.958*Math.cos(2*Math.PI*f1/rate)*lo-.979**2*loPrev
   const high=pulse+air+1.93*Math.cos(2*Math.PI*f2/rate)*hi-.965**2*hiPrev
   loPrev=lo;lo=low;hiPrev=hi;hi=high
   const envelope=Math.min(1,t*8,(1-t)*4)
   data[cursor++]=envelope*Math.tanh((lo*f1+hi*f2*.54)/5100)
  }
  cursor+=Math.floor(rate*(i%4===3 ? .085 : .012))
 }
 return out
}

let context,pending,playing
function play(){
 if(!pending||context?.state!=='running'||document.hidden)return
 const {id,text}=pending
 pending=null
 const source=context.createBufferSource(),volume=context.createGain()
 source.buffer=babble(context,id,text)
 volume.gain.value=mix.voice
 source.connect(volume).connect(context.destination)
 playing=source
 source.onended=()=>{
  source.disconnect()
  volume.disconnect()
  if(playing===source)playing=null
 }
 foreground(source);source.start()
}
function unlock(){
 if(!pending)return
 try{
  context??=new AudioContext()
  if(context.state==='running')play()
  else context.resume().then(play).catch(()=>{})
 }catch{ /* Dialogue remains playable without audio. */ }
}

export function hush(){
 pending=null
 if(playing){
  playing.stop()
  playing=null
 }
}
export function speak(id,text){
 hush()
 if(!text||typeof AudioContext==='undefined'||typeof document==='undefined'||document.hidden)return
 pending={id,text}
 if(context?.state==='running'||globalThis.navigator?.userActivation?.hasBeenActive)unlock()
}
if(typeof AudioContext!=='undefined'&&typeof document!=='undefined'){
 for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock,true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()})
}
