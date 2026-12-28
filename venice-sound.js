import {scoreContext,setScore} from './town-music.js'

const rate=24000,tau=2*Math.PI

// Compose the instrumental and physical layers separately for the two mute buttons.
function render(context,seconds,compose){
 const buffer=context.createBuffer(1,Math.ceil(seconds*rate),rate)
 const data=buffer.getChannelData(0)
 function layer(at,length,sample){
  const first=Math.round(at*rate),n=Math.round(length*rate)
  for(let i=0;i<n&&first+i<data.length;i++)data[first+i]+=sample(i/rate,i/n)
 }
 function tone(at,length,hz,level,end=hz,attack=.014){
  layer(at,length,(t,u)=>level*Math.min(1,t/attack)*(1-u)**2*Math.sin(tau*t*(hz+(end-hz)*u/2)))
 }
 // Two low passes give the surge a body under the hiss of the spray.
 function wash(at,length,level,cutoff,attack){
  let low=0,body=0
  layer(at,length,(t,u)=>{
   low+=cutoff*(2*Math.random()-1-low)
   body+=.045*(low-body)
   return (low+body)*level*Math.min(1,t/attack)*(1-u)
  })
 }
 compose(tone,wash,layer)
 return buffer
}

function crossing(note){
 note(0,3.5,73.42,.045,73.42,.65)
 note(.55,2.95,110,.03,110,.55)
 note(1.7,1.8,155.56,.024,155.56,.32)
}
function tower(note){
 note(0,1.3,73.42,.05,69,.15)
 note(.04,1.26,155.56,.027,147,.2)
}
function undertow(note){
 // Narrow the interval above the bass as the paddle loses the race.
 for(const [at,hz] of [[0,110],[1.28,103.83],[2.5,98],[3.32,92.5],[4,87.31],[4.54,82.4],[4.98,77.78]]){
  const length=Math.min(5.4-at,1.7)
  note(at,length,73.42,.064,73.42,.055)
  note(at,length,hz*2,.031,hz*2,.09)
 }
 note(7,4.6,73.42,.045,69,.44)
 note(8.3,3.3,155.56,.032,146.83,.24)
 note(10,1.6,110,.04,98,.24)
}
function wreck(tone,wash,layer){
 wash(0,5.4,.22,.07,1.2)
 wash(2.4,3,.44,.12,1.9)
 wash(4.4,1,.28,.28,.55)
 // Steam whistle, two short calls then a long one swallowed by the water.
 for(const [at,length] of [[.38,.54],[1.12,.54],[2.54,2.86]]){
  layer(at,length,(t,u)=>{
   const a=tau*(146*t+1.6*Math.sin(3*t)-(length>1?12:2)*u*u*t)
   return .047*Math.min(1,t*13,(1-u)*7)*(Math.sin(a)+.55*Math.sin(a*1.49)+.23*Math.sin(a*3.01))
  })
 }
 for(let i=0;i<14;i++){
  const at=2.55+.29*i-.007*i*i
  tone(at,.25,98,.072,52)
  wash(at,.2,.11,.32,.013)
 }
 // Below the surface, just a few trapped bubbles.
 tone(5.38,.84,91,.034,43)
 for(const at of [5.66,5.74,6.17,6.49])tone(at,.094,305,.012,554)
 wash(6.88,1.9,.39,.17,.18)
 tone(7,1.45,87,.118,46)
 wash(8.27,1.62,.26,.29,.12)
 wash(8.48,1.27,.13,.5,.18)
 // Line draws taut. A timber crunch, then the bell goes overboard.
 wash(9.98,.17,.29,.81,.005)
 tone(10,.47,385,.075,147)
 for(let i=0;i<8;i++)tone(10.27+i*.09,.11,175+i*8,.033,129)
 tone(11.6,1.16,128,.21,41)
 for(const [i,hz] of [268,117,344,198,79].entries()){
  const at=11.6+i*.047
  wash(at,.29,.21,.53,.004)
  tone(at,.44,hz,.084,hz*.65)
 }
 for(const hz of [466,949,1253,1864])tone(11.83,.7,hz,.045, hz*.98,.004)
 wash(12.5,1.28,.32,.24,.055)
 tone(12.52,.39,173,.091,61)
 tone(12.76,.48,317,.017,439)
}
function lagoon(tone,wash){
 for(const [i,at] of [0,2.7,4.3,8.2,11.6,13].entries()){
  wash(at,3,.028,.09,.75)
  tone(at+.5,.14,278+i*17,.005,391+i*23)
 }
}

function stem(seconds,compose,film){
 let source,buffer
 return play=>{
  if(!play){source?.stop();source=null;return}
  if(source)return
  const context=scoreContext()
  if(!context)return
  buffer??=render(context,seconds,compose)
  source=context.createBufferSource()
  source.buffer=buffer
  source.loop=!film
  source.connect(context.destination)
  source.start(0,film?.elapsed??film?.time??0)
 }
}

export function veniceScore(scene,film){
 if(scene==='crossing'||scene==='tower'){
  const duration=film.beat.duration
  setScore(stem(duration,scene==='crossing'?crossing:tower,film),
   stem(duration,(_,wash)=>wash(0,duration,.13,.06,duration*.55),film))
 }else if(scene==='wreck'){
  setScore(stem(film.duration,undertow,film),stem(film.duration,wreck,film))
 }else if(scene==='lagoon')setScore(()=>{},stem(16,lagoon))
}
