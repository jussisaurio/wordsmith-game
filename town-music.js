import {soundtrack} from './town-mix.js'
const track=document.querySelector('#soundtrack')
const toggle=document.querySelector('#music')
let enabled=true,started=false
soundtrack(track)

function sync(){
 if(!enabled||document.hidden){track.pause();return}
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
document.addEventListener('click',begin)
document.addEventListener('contextmenu',begin)
document.addEventListener('keydown',begin)
document.addEventListener('visibilitychange',()=>{if(started)sync()})
toggle.onclick=()=>{
 enabled=!enabled
 started=true
 toggle.setAttribute('aria-pressed',String(enabled))
 toggle.title=enabled?'Mute music':'Enable music'
 sync()
}
