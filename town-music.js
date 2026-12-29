import {soundtrack} from './town-mix.js'
import {scoreTrack} from './studio/loop.js'
import ferry from './studio/ferry.json' with {type:'json'}
const original=globalThis.document?.querySelector('#soundtrack')
const synth=original?.dataset?.score==='ferry'||new URLSearchParams(globalThis.location?.search).get('score')==='1'
const track=original&&synth?scoreTrack(ferry,scoreContext):original
const toggle=globalThis.document?.querySelector('#music')
let enabled=true,started=false,score=null,ambience,context

export function scoreContext(){
 if(!globalThis.AudioContext)return
 try{
  context??=new AudioContext()
  if(context.state==='suspended')context.resume().catch(()=>{})
  return context
 }catch{return}
}

// Exactly one music source owns playback, including across gestures and tab changes.
export function setScore(player,environment){
 if(!track)return
 score?.(false)
 ambience?.(false)
 score=player
 ambience=environment
 sync()
}
function sync(){
 const visible=started&&!document.hidden
 ambience?.(visible&&document.querySelector('#effects')?.getAttribute?.('aria-pressed')!=='false')
 const play=visible&&enabled
 if(score||!play){
  track.pause()
  score?.(play)
  return
 }
 if(track.paused)track.play().catch(error=>{
  // A browser may require another gesture after a tab switch.
  if(error.name!=='AbortError'&&error.name!=='NotAllowedError')console.warn(error)
 })
}

function begin(event){
 if(toggle.contains(event.target)||event.ctrlKey||event.metaKey||event.altKey)return
 started=true
 sync()
}
if(track){
 soundtrack(track)
 document.addEventListener('click',begin)
 document.addEventListener('contextmenu',begin)
 document.addEventListener('keydown',begin)
 document.addEventListener('visibilitychange',sync)
 toggle.onclick=()=>{
  enabled=!enabled
  started=true
  toggle.setAttribute('aria-pressed',String(enabled))
  toggle.title=enabled?'Mute music':'Enable music'
  sync()
 }
}
