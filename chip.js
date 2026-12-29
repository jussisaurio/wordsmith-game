import {sampleRate} from './synth.js'

// Two edges of the same ramp make a pulse. Move one edge to animate the
// duty cycle. Tables are built at the requested bandwidth, so even an upward
// scoop into a high note has no out-of-band harmonics to fold back down.
const size=2048,tau=Math.PI*2
const bank=new Map()
function ramp(count){
 if(bank.has(count))return bank.get(count)
 const table=new Float32Array(size+1)
 for(let n=1;n<=count;n++){
  const gain=2/(n*Math.PI)*Math.cos(.5*Math.PI*n/(count+3))
  const step=tau*n/size
  for(let i=1;i<size;i++)table[i]+=Math.sin(step*i)*gain
 }
 bank.set(count,table)
 return table
}
function read(table,p){
 const x=(p-Math.floor(p))*size,i=x|0
 return table[i]+(x-i)*(table[i+1]-table[i])
}
const profiles={
 square:{tail:.079,attack:.004,cut:3600,floor:1550,decay:.16,damp:1.55,volume:.68},
 saw:{tail:.117,attack:.012,cut:4550,floor:960,decay:.19,damp:1.12,volume:1.28},
 pulse:{tail:.054,attack:.002,cut:6100,floor:1240,decay:.067,damp:1.3,volume:.79},
 sub:{tail:.074,attack:.002,cut:2070,floor:340,decay:.089,damp:.87,volume:.99}
}
export const chipPatches={
 square:{program:80,pan:-.13},saw:{program:81,pan:.12},
 pulse:{program:80,pan:.38},sub:{program:38,pan:0}
}
export const chipTail=voice=>profiles[voice]?.tail
export function chip(data,voice,f,v,d,random,bend){
 const {attack,cut,floor,decay,damp,volume}=profiles[voice]
 const square=voice==='square',bass=voice==='sub',saw=voice==='saw'
 const initial=2**(bend/1200)-1
 const top=f*Math.max(1,initial+1)*1.023
 const count=Math.floor(.445*sampleRate/top)
 const wave=ramp(count)
 const width=random()*.014
 const lfo=tau*(5.48+.18*random())
 const drift=.0039+.0006*random()
 const glide=Math.min(.092,d*.64)
 const fall=Math.exp(-1/(decay*sampleRate))
 let phase=.001,env=1,ic1=0,ic2=0,g=0,a=0
 for(let i=0;i<data.length;i++){
  const t=i/sampleRate
  const vibrato=bass?0:Math.min(1,Math.max(0,(t-.09)*4))*Math.sin(lfo*t)
  const scoop=t<glide?initial*(1-t/glide)**2:0
  phase+=f/sampleRate*(1+scoop+.0068*vibrato)
  const centre=read(wave,phase)
  let x
  if(saw){
   // A narrow unison stack with a stable core for mono playback.
   x=.75*centre+.21*read(wave,phase*(1-drift)+.054)+.21*read(wave,phase*(1+drift)-.054)
  }else if(bass){
   x=.68*Math.sin(tau*phase)+.73*centre-.19*read(wave,phase+.32)+.19*Math.sin(2*tau*phase)
  }else{
   const duty=square?.5+width+.046*Math.sin(t*12):.15+.16*env+.047*Math.sin(t*17)
   x=centre-read(wave,phase+duty)
  }
  // Trapezoidal state variable low-pass. Control rate is 3 kHz.
  if(!(i&7)){
   const hz=Math.min(8600,Math.max(floor,1.53*f)+cut*env*(.23+.77*v))
   g=Math.tan(Math.PI*hz/sampleRate)
   a=1/(1+g*(g+damp))
  }
  const b=a*(ic1+g*(x-ic2)),low=ic2+g*b
  ic1=2*b-ic1
  ic2=2*low-ic2
  const amp=Math.min(1,t/attack)*(.71+.29*env)*(1+.023*vibrato)
  data[i]=volume*amp*low
  env*=fall
 }
}
