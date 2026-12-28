import {meal} from './feeding.js'
import {mix,foreground} from './town-mix.js'
// Short mono cues, synthesized once on first use. A falling pair knocks
// against resistance, a split fans out, and a join lands on a single note.
const rate=24000
const tau=2*Math.PI
const cues={
 clap({tap,rub}){
  rub(.09,.12,.15)
  tap(.09,355,.14,.16,-.64)
  tap(.094,860,.09,.12,-.4)
 },
 click({tap}){
  tap(.09,1280,.04,.09,-.32)
 },
 rustle({rub}){
  for(const time of [0,.025,.065,.12])rub(time,.058,.17-time*.85)
 },
 swing({rub,tap}){
  rub(.03,.16,.12)
  rub(.09,.13,.16)
  tap(.09,925,.16,.045,-.69)
  tap(.17,1880,.18,.022,-.05)
 },
 shutter({rub,tap}){
  for(const time of [0,.095]){rub(time,.06,.15);tap(time,285,.062,.14,-.33)}
 },

 feast({tap,rub,layer}){
  for(const [i,t] of meal.bites.entries()){
   rub(t,.09,.19);tap(t,330-i*42,.11,.14,-.65);tap(t+.04,620,.07,.07,-.6)
  }
  tap(meal.gulp,125,.17,.13,1.8)
  layer(meal.burp,.34,(t,u)=>{
   const a=tau*(115*t-94*t*t)+.45*Math.sin(105*t)
   return (.104*Math.sin(a)+.063*Math.sin(2*a)+.038*Math.sin(4*a))*Math.sin(Math.PI*u)**.55
  })
  rub(meal.spit,.11,.17);tap(meal.spit,540,.23,.115,.9)
 },
 boing({tap,rub}){
  rub(0,.22,.07)
  tap(0,190,.22,.08,.45)
  tap(.27,435,.32,.095,-.76)
  tap(.385,262,.28,.055,.52)
  tap(.5,335,.25,.035,-.32)
 },
 needle({rub,tap}){
  rub(0,.18,.18);tap(.08,650,.17,.1,-.7);rub(.17,.08,.08)
 },
 honk({tap,rub}){
  rub(0,.12,.08)
  for(const [j,hz] of [392,523,247].entries()){
   const start=j*.093
   for(const [partial,gain] of [[1,.12],[2,.067],[3,.042],[4,.028]])
    tap(start,partial*hz,j===2?.44:.17,gain,j===2?-.44:.1)
  }
 },
 unlock({tap,rub}){
  rub(0,.09,.19);rub(.13,.25,.11)
  tap(.04,168,.14,.12);tap(.14,95,.29,.2)
  for(const [i,hz] of [523,659,784].entries())tap(.23+i*.085,hz,.38,.09)
 },
 reject({tap,rub}){
  rub(0,.06,.10)
  tap(0,245,.095,.15,-.17)
  tap(.069,174,.13,.14,-.27)
 },
 split({tap,rub}){
  rub(0,.115,.22)
  tap(.01,480,.085,.12,-.24)
  tap(.063,660,.14,.10,.26)
  tap(.085,375,.1,.09,-.22)
 },
 join({tap,rub}){
  rub(0,.065,.16)
  tap(0,330,.09,.11,.24)
  tap(.04,495,.075,.09,-.12)
  tap(.075,660,.22,.13)
 },
 take({tap,rub}){rub(0,.065,.09);tap(.008,480,.094,.1,.45)},
 place({tap,rub}){tap(0,250,.105,.15,-.13);rub(.009,.058,.11)},
 select({tap}){tap(0,790,.055,.055)},
 unload({tap,rub}){rub(0,.105,.14);tap(.035,520,.095,.08);tap(.1,280,.13,.13)},
 travel({tap,rub}){
  for(const t of [0,.115]){rub(t,.1,.09);tap(t+0.01,185,.07,.07,-.19)}
 },
 mix({tap,rub}){
  for(const t of [0,.087,.17]){
   rub(t,.09,.09)
   tap(t,315+370*t,.105,.09,.56)
  }
 },
 crank({tap,rub}){
  rub(0,.2,.08)
  for(const t of [0,.048,.088,.12])tap(t,270+t*540,.067,.095,-.08)
 },
 mill({tap,rub}){tap(0,255,.13,.11);rub(.03,.29,.135);tap(.16,510,.2,.08)},
 bake({tap}){tap(0,880,.4,.095);tap(.115,1318,.4,.075)},
 wake({tap}){tap(0,270,.14,.09,.9);tap(.096,560,.18,.09,.45)},
 finish({tap}){
  for(const [i,note] of [392,494,587,784].entries())tap(.092*i,note,.42,.105)
 }
}

function synth(context,score){
 let samples=new Float32Array(rate*.8)
 let end=0
 function layer(start,length,voice){
  const first=Math.round(rate*start),count=Math.round(rate*length)
  end=Math.max(end,first+count)
  if(end>samples.length){
   const next=new Float32Array(Math.max(end,samples.length*2))
   next.set(samples);samples=next
  }
  for(let i=0;i<count;i++)samples[first+i]+=voice(i/rate,i/count)
 }
 // The upper resonance of a struck wooden block fades before its body.
 function tap(start,hz,length,level,bend=0){
  layer(start,length,(t,u)=>{
   const a=tau*hz*t*(1+.5*bend*u)
   const body=Math.sin(a)+.32*(1-u)**5*Math.sin(2.61*a)
   return level*body*Math.min(1,t*640)*(1-u)**3
  })
 }
 // A softly band-limited scrape with the uneven pressure of turning a page.
 function rub(start,length,level){
  let low=0,high=0
  layer(start,length,(t,u)=>{
   const noise=Math.random()*2-1
   low+=.11*(noise-low)
   high+=.54*(noise-high)
   const pressure=.72+.18*Math.sin(t*254)+.1*Math.sin(t*443)
   return level*(high-low)*pressure*Math.sin(Math.PI*u)
  })
 }
 score({tap,rub,layer})
 for(let i=0;i<end;i++)samples[i]*=mix.effects
 const buffer=context.createBuffer(1,end,rate)
 buffer.getChannelData(0).set(samples.subarray(0,end))
 return buffer
}

export function createFoley(){
 let context,muted=false,resuming=false,pending
 const buffers=new Map(),active=new Set()
 function unlock(){
  if(muted||!globalThis.AudioContext||resuming)return
  try{
   context??=new AudioContext()
   if(context.state==='running')return
   resuming=true
   context.resume().then(()=>{
    const next=pending
    pending=null
    if(next&&performance.now()-next.time<160)play(next.name)
   }).catch(()=>{pending=null}).finally(()=>{resuming=false})
  }catch{resuming=false}
 }
 function play(name){
  if(muted||globalThis.document?.hidden||!Object.hasOwn(cues,name))return
  if(context?.state!=='running'){
   unlock()
   if(context?.state!=='running'){
    if(resuming)pending={name,time:performance.now()}
    return
   }
  }
  if(active.size>=6)return
  if(!buffers.has(name))buffers.set(name,synth(context,cues[name]))
  const source=context.createBufferSource()
  source.buffer=buffers.get(name)
  source.playbackRate.value=.98+Math.random()*.04
  source.connect(context.destination)
  source.onended=()=>{active.delete(source);source.disconnect()}
  active.add(source)
  foreground(source);source.start()
 }
 function mute(value){
  muted=!!value
  if(!muted)return
  pending=null
  for(const source of active)source.stop()
  active.clear()
 }
 return {unlock,play,mute}
}
