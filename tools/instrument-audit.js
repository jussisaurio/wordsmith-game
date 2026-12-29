import {hz,sampleRate,renderInto} from '../synth.js'
import {patches,playNote} from '../instruments.js'
import {renderScore} from '../score.js'
import {readdirSync,readFileSync} from 'node:fs'

const failures=[]
const db=power=>10*Math.log10(Math.max(1e-14,power))
function check(condition,label){
 if(!condition)failures.push(label)
}

// Probe each key independently, including extreme register/velocity pairs.
// Project on the requested fundamental. A missing pitch can still have
// substantial RMS (e.g. pick noise, aliasing or a misplaced upper harmonic).
function probe(voice,key,v){
 const pcm=new Float32Array(sampleRate*.38)
 renderInto(pcm,rack=>playNote(rack,voice,0,key,.32,v))
 const w=2*Math.PI*hz(key)/sampleRate
 let a=0,b=0,sum=0,peak=0
 for(const [i,x] of pcm.entries()){
  sum+=x*x
  peak=Math.max(peak,Math.abs(x))
  a+=Math.cos(w*i)*x
  b+=Math.sin(w*i)*x
 }
 const power=sum/pcm.length
 const tone=2*(a*a+b*b)/pcm.length**2
 const name=[voice,key,v].join('/')
 check(Number.isFinite(power)&&power>1e-10,name+' missing or invalid audio')
 check(peak<.5,name+' lacks headroom')
 if(!patches[voice].drums)check(tone>.012*power,name+' weak fundamental')
 return {power,peak}
}

for(const voice of Object.keys(patches)){
 let peak=0,dynamics=Infinity
 for(let key=24;key<=92;key++){
  const soft=probe(voice,key,32),loud=probe(voice,key,127)
  peak=Math.max(peak,loud.peak)
  dynamics=Math.min(dynamics,db(loud.power/soft.power))
 }
 check(dynamics>6,voice+' lacks velocity response')
 console.log(voice,'peak',db(peak*peak).toFixed(1),'dBFS, soft/loud difference ≥',dynamics.toFixed(1),'dB')
}

for(const file of readdirSync('studio').filter(f=>f.endsWith('.json'))){
 const song=JSON.parse(readFileSync('studio/'+file))
 const start=performance.now(),pcm=renderScore(song)
 const elapsed=performance.now()-start
 let energy=0,side=0,peak=0,step=0,dc=0
 for(let i=0;i<pcm.length;i+=2){
  const l=pcm[i],r=pcm[i+1]
  energy+=l*l+r*r
  side+=(l-r)**2
  peak=Math.max(peak,Math.abs(l),Math.abs(r))
  dc+=l+r
  if(i)step=Math.max(step,Math.abs(l-pcm[i-2]),Math.abs(r-pcm[i-1]))
 }
 const seam=Math.max(Math.abs(pcm[0]-pcm.at(-2)),Math.abs(pcm[1]-pcm.at(-1)))
 const power=energy/pcm.length
 check(Number.isFinite(power)&&power>.000025&&peak<.5,file+' invalid signal or clipping risk')
 check(Math.abs(dc/pcm.length)<.0002,file+' DC offset')
 check(side/energy>.001&&side/energy<1.6,file+' collapsed stereo or mono cancellation')
 check(seam<.02&&seam<step,file+' loop discontinuity')
 console.log(file,Math.round(elapsed)+'ms',db(power).toFixed(1),'dB RMS, peak',db(peak*peak).toFixed(1),'dBFS, seam',seam.toFixed(5))
}
console.log(failures.length,'findings across',Object.keys(patches).length*69*2,'note renders and the bundled scores')
if(failures.length){console.error(failures.slice(0,20));process.exitCode=1}
