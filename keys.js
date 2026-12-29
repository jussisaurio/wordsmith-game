import {sampleRate} from './synth.js'

// Two carrier/modulator pairs. Each carrier has its own pitch, decay
// and modulation envelope. A struck tine sheds its bright attack long
// before its fundamental dies, whereas brass opens up as it swells.
const sounds={
 tine:{attack:.002,tail:.48,level:.95,pairs:[
  [1,1,1,.93,.82,.055,.20],[1.003,10.997,.52,.52,1.91,.127,.09]
 ]},
 glass:{attack:.006,tail:.82,level:.87,pairs:[
  [1,3.015,1,.83,1.23,.22,.07],[3.003,5.51,.47,.45,1.05,.23,.12]
 ]},
 brass:{attack:.032,tail:.103,level:1,pairs:[
  [1,1,.88,7,1.47,.15,.78],[1.996,.998,.52,4,1.62,.16,.55]
 ]},
 nylon:{attack:.004,tail:.09,level:1,pairs:[
  [1,2,.88,1.28,.53,.071,.15],[2.002,1.001,.4,.52,.86,.13,.39]
 ]},
 wire:{attack:.002,tail:.108,level:1.04,pairs:[
  [1,1,1,.55,2.1,.059,.61],[2.002,2.002,.62,.22,1.93,.085,.38]
 ]}
}
export const keyboard={
 tine:{program:4,pan:-.22},glass:{program:98,pan:.25},
 brass:{program:61,pan:-.09},nylon:{program:24,pan:.22},
 wire:{program:39,pan:0}
}
export const keyTail=voice=>sounds[voice]?.tail

const tau=Math.PI*2
export function keys(data,voice,f,v,d,random,bend){
 const {attack,level,pairs}=sounds[voice]
 const horn=voice==='brass',pluck=voice==='nylon'
 const slope=2**(bend/1200)-1
 const slide=Math.min(.09,.63*d)
 const speed=5.34+random()*.29
 const vibrato=(horn?.008:pluck?.0036:0)*Math.min(1,780/f)
 const height=f*(1+Math.max(0,slope))*1.02
 for(const [ratio,multiple,volume,life,index,drop,rest] of pairs){
  // Reduce the sideband budget towards the top of the keyboard.
  const room=(sampleRate*.43/height-ratio)/multiple
  const depth=Math.min(1,Math.max(0,room/(index+rest+1)))
  const decay=Math.exp(-1/(life*sampleRate))
  const fade=Math.exp(-1/(drop*sampleRate))
  let phase=0,energy=level*volume,transient=1
  for(let i=0;i<data.length;i++){
   const t=i/sampleRate
   const swell=Math.min(1,t/Math.min(attack,.52*d))
   const motion=vibrato*Math.sin(t*tau*speed)*Math.max(0,Math.min(1,(t-.09)*6))
   const port=t<slide?slope*(1-t/slide)**2:0
   phase+=tau*f/sampleRate*(1+port+motion-(horn?.025:0)*(1-swell))
   const mod=depth*(.22+.78*v)*(transient*index+rest)*(horn?swell:1)
   data[i]+=energy*swell*Math.sin(phase*ratio+mod*Math.sin(phase*multiple))
   energy*=decay
   transient*=fade
  }
 }
}
