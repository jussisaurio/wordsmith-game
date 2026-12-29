import {sampleRate,hz} from './synth.js'

// General MIDI key positions. The rest of the keyboard is a tuned tom bank.
export const kitKeys={
 35:'Deep kick',36:'Kick',37:'Rim',38:'Snare',39:'Clap',40:'Piccolo',
 42:'Closed hat',44:'Pedal hat',46:'Open hat',49:'Crash',51:'Ride',54:'Tambourine',70:'Shaker'
}
const tau=2*Math.PI
const decay=t=>Math.exp(-1/(sampleRate*t))
const clamp=x=>Math.min(1,Math.max(0,x))
function skin(data,key,v,random){
 const kick=key===35||key===36,snare=key===38||key===40,rim=key===37
 const f=kick?(key===35?48:57):snare?(key===40?223:183):rim?494:hz(key)
 const pitchFall=decay(kick?.017:.011),bodyFall=decay(kick?.107:snare?.065:rim?.023:.108)
 const buzzFall=decay(snare?.056:rim?.016:.006),snapFall=decay(.0028)
 let pitch=1,body=1,buzz=1,snap=1,phase=0,low=0,band=0,chest=0
 for(let i=0;i<data.length;i++){
  const n=random()
  low+=.35*(n-low)
  band+=.76*(n-band)
  chest+=.12*(low-chest)
  phase+=tau/sampleRate*(f+(kick?115:snare?74:63)*pitch+snap*210)
  const fundamental=Math.sin(phase)
  const skin=kick?1.45*fundamental+.38*Math.sin(2*phase)*body+.17*Math.sin(3*phase)*body:
   fundamental+.51*Math.sin(1.61*phase)+.28*Math.sin(2.24*phase)*body
  const wires=(band-.86*low)*(snare?1.87:rim?.88:.26)*buzz
  const beater=(.49*n+.42*Math.sin(phase*3))*snap*v
  const hammer=kick?(3.6*(low-chest)+.7*Math.sin(phase*6))*buzz+.19*Math.sin(phase*5)*body**3:0
  const x=skin*body+wires+beater+hammer
  data[i]=x*(kick?1.57:1.21)/(1+.42*x*x)
  pitch*=pitchFall;body*=bodyFall;buzz*=buzzFall;snap*=snapFall
 }
}
function clap(data,random){
 const gap=Math.round(sampleRate*.009)
 let low=0,env=0,fade=0
 for(let i=0;i<data.length;i++){
  if(i<=gap*3&&i%gap===0){
   env=1.65
   fade=decay(i===gap*3?.057:.005)
  }
  const n=random()
  low+=.31*(n-low)
  data[i]=(n-low)*env
  env*=fade
 }
}
function metal(data,key,v,random){
 const crash=key===49,ride=key===51,shaker=key===70
 const sustain=crash?.36:ride?.22:key===46?.092:key===54?.071:shaker?.041:.022
 const tail=decay(sustain),hit=decay(.012)
 // A cluster of inharmonic modes sits just above the noise. Generate each
 // as a two-pole oscillator, with a different tuning on every strike.
 for(const f of [3163,3931,4247,5083,5897,6449,7043,8077,9011]){
  const w=tau*f*(1+.012*random())/sampleRate
  const c=2*Math.cos(w)
  let a=0,b=Math.sin(w)*(ride?.108:shaker?0:.068)
  for(let i=0;i<data.length;i++){
   data[i]+=b
   const next=c*b-a
   a=b;b=next
  }
 }
 let low=0,prior=0,env=1,attack=1
 for(let i=0;i<data.length;i++){
  const n=random()
  low+=.79*(n-low)
  const air=(n-low)*1.46+(n-prior)*.13
  prior=n
  const t=i/sampleRate
  data[i]=(air+data[i])*(env+.47*attack*v)*clamp(t/(shaker?.016:.0005))*(crash?.83:.79)
  env*=tail;attack*=hit
 }
}
export function drum(key,d,v,random){
 const metalKey=[42,44,46,49,51,54,70].includes(key)
 const length=key===49?2.1:key===51?1.2:key===46?Math.min(.86,d+.042):metalKey?.4:.72
 const data=new Float32Array(Math.round(length*sampleRate))
 if(key===39)clap(data,random)
 else if(metalKey)metal(data,key,v,random)
 else skin(data,key,v,random)
 for(let i=0;i<data.length;i++)data[i]*=clamp(i/9)*clamp((data.length-i)/720)
 return data
}
