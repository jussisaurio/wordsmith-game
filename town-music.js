import {soundtrack} from './town-mix.js'
const track=globalThis.document?.querySelector('#soundtrack')
const toggle=globalThis.document?.querySelector('#music')
let enabled=true,started=false,score=null

// Exactly one music source owns playback, including across gestures and tab changes.
export function setScore(player,speed=1){
 if(!track)return
 score?.(false)
 score=player
 track.preservesPitch=speed===1
 track.playbackRate=speed
 sync()
}
function sync(){
 const play=started&&enabled&&!document.hidden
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
