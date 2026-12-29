// The score and MIDI exporter share this palette. Program numbers in MIDI
// files are zero-based. Audio patches are synthesized here, with no samples.
import {sampleRate,hz} from './synth.js'
import {chipPatches,chipTail,chip} from './chip.js'
import {keyboard,keyTail,keys} from './keys.js'
import {drum} from './kit.js'
export const patches={
 ...keyboard,...chipPatches,kit:{drums:true,pan:0},
 bell:{program:10,pan:.22},harp:{program:46,pan:-.36},bass:{program:32,pan:0},
 lute:{program:24,pan:.28},flute:{program:73,pan:-.12},reeds:{program:71,pan:.15},
 marimba:{program:12,pan:-.27},felt:{program:0,pan:-.19},
 choir:{program:52,pan:-.27},strings:{program:48,pan:.32},concertina:{program:21,pan:-.14}
}
const tau=2*Math.PI
const limit=sampleRate*.44
const cents=n=>2**(n/1200)
const clamp=x=>Math.max(0,Math.min(x,1))

// All performance variation is keyed to the note, so the mix is identical
// after an edit, export or loop. It never depends on track or render order.
function noise(seed){
 return ()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/2147483648-1
 }
}

// Each resonant mode starts at a zero crossing. This recurrence is a damped
// sinusoid with a measured decay time in seconds, independent of note length.
function mode(data,f,amplitude,decay){
 if(f>=limit||Math.abs(amplitude)<.0005)return
 const w=f*tau/sampleRate,r=Math.exp(-1/(sampleRate*decay))
 const a=2*r*Math.cos(w),b=r*r
 let prior=0,y=amplitude*Math.sin(w)*r
 const n=Math.min(data.length,Math.ceil(sampleRate*decay*8))
 for(let i=1;i<n;i++){
  data[i]+=y
  const next=a*y-b*prior
  prior=y;y=next
 }
}

const strings={
 // Spectral envelope, decay, strike point, stiffness and a second course.
 bass:{body:[1,.64,.39,.32,.2,.11,.08,.07,.05],decay:.64,point:.19,stretch:.00008,double:0},
 harp:{body:[1,.53,.42,.3,.22,.21,.17,.1,.07,.07,.06,.05],decay:.74,point:.24,stretch:.00012,double:1.9},
 lute:{body:[1,.73,.46,.39,.28,.21,.19,.15,.13,.11,.08,.06,.05,.04],decay:.41,point:.15,stretch:.00004,double:5.7},
 felt:{body:[1,.64,.36,.19,.22,.17,.13,.08,.06,.05,.03],decay:1.08,point:.12,stretch:.00025,double:2.7}
}
function string(data,kind,f,v,random){
 const {body,point,decay,stretch,double}=strings[kind]
 const place=point+.025*random()
 const bright=(.42+v*.85)*(kind==='felt'?.75:1)
 const sustain=decay*(220/f)**.22
 const gain=kind==='bass'?.84:kind==='lute'?.7:.78
 for(const [h,weight] of body.entries()){
  const n=h+1
  const freq=f*n*Math.sqrt(1+stretch*(n*n-1))
  const amp=gain*weight*(h?bright*Math.sin(n*Math.PI*place):1)
  const time=sustain/(1+.38*h+.055*h*h)
  mode(data,freq,amp*(double ? .76 : 1),time)
  if(double)mode(data,freq*cents(double),amp*.3,time*.87)
 }
 // A fingernail, hammer or thumb hitting the soundboard.
 const click=kind==='bass'?88:kind==='lute'?195:kind==='felt'?120:310
 mode(data,click,.13*v,.026)
 mode(data,click*2.52,.1*v,.013)
 let previous=0
 for(let i=0;i<Math.min(data.length,700);i++){
  const raw=random()
  previous+=.53*(raw-previous)
  data[i]+=previous*.13*v*(1-i/700)**4
 }
}

function mallet(data,voice,f,v){
 // Tuned wooden bars and cast metal have very different upper modes.
 const modes=voice==='bell'?
  [[1,.8,.69],[1.003,.17,.44],[2.001,.25,.29],[2.74,.19,.15],[4.07,.21,.19],[5.41,.1,.06],[6.79,.075,.04]]:
  [[1,1,.20],[3.99,.53,.065],[9.78,.26,.023],[14.1,.12,.012]]
 for(const [ratio,amp,time] of modes)
  mode(data,f*ratio,amp*(ratio>1.1?v+.28:1),time*(440/f)**.25)
}

// Two banks of vowel resonances. Frequencies stay put as the choir
// changes pitch, rather than following the harmonics up the keyboard.
function vowel(f){
 const weights=[]
 for(let n=1;n<=Math.min(26,Math.floor(limit/f));n++){
  const band=(centre,width)=>Math.exp(-(((n*f-centre)/width)**2))
  weights.push((n===1?.7:.06)+(1.12*band(660,155)+.8*band(1080,180)+
   .49*band(2540,285)+.15*band(3350,270))/Math.sqrt(n))
 }
 return weights
}
const sustained={
 choir:{attack:.163,motion:14,noise:.051},
 flute:{body:[1,.26,.095,.035,.025],attack:.053,motion:14,noise:.037},
 reeds:{body:[.89,.16,.51,.12,.19,.05,.09,.028,.043],attack:.047,motion:7,noise:.02},
 concertina:{body:[.88,.5,.38,.26,.22,.16,.13,.1,.09,.06,.04],attack:.034,motion:3,noise:.013},
 strings:{body:[.79,.65,.42,.36,.31,.23,.17,.12,.11,.09,.07,.06,.04,.03,.02],attack:.11,motion:12,noise:.024}
}
function sustain(data,kind,f,v,random,d,bend){
 const {attack,motion,noise}=sustained[kind]
 const body=kind==='choir'?vowel(f):sustained[kind].body
 const scoop=cents(bend)-1
 const slide=Math.min(d*.64,.092)
 const vibrato=(5+random()*.42)*tau
 // A principal voice stays on pitch. A pair of symmetric detuned reeds
 // alone can almost cancel on low notes and lose the centre at the top.
 const players=kind==='choir'?[[0,.54],[-11,.22],[8,.24],[-4,.15],[16,.12]]:kind==='strings'?[[0,.54],[-6,.23],[6,.23]]:kind==='concertina'?[[0,.68],[6,.32]]:[[0,1]]
 for(const [spread,weight] of players){
  const pitch=f*cents(spread)
  const step=pitch*tau/sampleRate
  const deviation=Math.min(1,740/pitch)
  const count=Math.min(body.length,Math.floor(limit/(pitch*Math.max(1,1+scoop))))
  const offset=random()*Math.PI
  let phase=offset*.26,air=0,last=0
  for(let i=0;i<data.length;i++){
   const t=i/sampleRate
   const lfo=Math.sin(t*vibrato+offset)
   const wind=clamp(t/Math.min(attack,d*.55))
   const dynamics=wind*(.92+.08*Math.sin(6*t+offset)+lfo*.04)
   phase+=step*(1+(t<slide?scoop*(1-t/slide)**2:0)+deviation*(.000578*motion*lfo*clamp((t-.05)*4)-.012*(1-wind)**2))
   // Generate the harmonic series with a single sine and cosine.
   const cosine=2*Math.cos(phase)
   let prev=0,y=Math.sin(phase),sum=0
   for(let h=0;h<count;h++){
    sum+=body[h]*y
    const next=cosine*y-prev
    prev=y;y=next
   }
   air+=.58*(random()-air)
   last+=.09*(air-last)
   data[i]+=weight*dynamics*(sum*(.8+.2*v)+(air-last)*noise*(1+4*(1-wind)))
  }
 }
}

export function playNote(rack,voice,start,midi,d,velocity,bend=0){
 const random=noise((start*sampleRate|0)+midi*1013904223)
 const f=hz(midi)*cents(random()*1.8),v=velocity/127
 if(voice==='kit'){
  const hit=drum(midi,d,v,random)
  let i=0
  rack.layer(start,hit.length/sampleRate,()=>hit[i++]*.083*v)
  return
 }
 const wind=sustained[voice]
 const tail=chipTail(voice)??keyTail(voice)??(wind?(voice==='choir'?.56:voice==='strings'?.29:.11):voice==='bass'?.13:voice==='lute'?.28:voice==='marimba'?.14:.74)
 const length=d+tail
 const data=new Float32Array(Math.round(length*sampleRate))
 if(chipPatches[voice])chip(data,voice,f,v,d,random,bend)
 else if(keyboard[voice])keys(data,voice,f,v,d,random,bend)
 else if(wind)sustain(data,voice,f,v,random,d,bend)
 else if(strings[voice])string(data,voice,f,v,random)
 else mallet(data,voice,f,v)
 if(voice==='nylon'){
  mode(data,f*3,.21,.23)
  mode(data,f*4,.23*v,.098)
  mode(data,f*5,.13*v,.078)
  mode(data,f*7,.1*v,.065)
  mode(data,106,.13*v,.035)
  mode(data,221,.12*v,.023)
  let pick=0
  for(let i=0;i<Math.min(620,data.length);i++){
   pick+=.63*(random()-pick)
   data[i]+=pick*.23*v*(1-i/620)**2
  }
 }
 const gain=.065*v*(.98+random()*.035)
 const onset=voice==='bass'?.006:voice==='bell'?.003:.0018
 let i=0
 rack.layer(start,length,t=>{
  const release=clamp((length-t)/tail)
  return data[i++]*gain*clamp(t/onset)*release*release*(3-2*release)
 })
}
