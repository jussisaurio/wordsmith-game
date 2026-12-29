// Replacing a run should discard the old checkpoint, keeping device preferences.
export function runPath(url,params={}){
 const flags=new URLSearchParams(params)
 if(new URLSearchParams(url.search).get('pad')==='1')flags.set('pad','1')
 return url.pathname+(flags.size?'?'+flags:'')
}

// One listener set for the whole run. The same session consumes keyboard,
// pointer and gamepad input. A brief press is exactly one square.
export function touchPad(controls){
 const pad=document.querySelector('#pad')
 if(!pad||!(globalThis.matchMedia?.('(any-pointer: coarse)').matches||
   new URLSearchParams(globalThis.location?.search).get('pad')==='1'))return {stop(){}}
 pad.hidden=false
 let held,timer,pointer
 function neutral(){
  if(!held)return
  const {button,session,repeat}=held
  held=null
  clearTimeout(timer)
  button.classList.remove('pressed')
  if(repeat)session.move(null)
 }
 function stop(){pointer=null;neutral()}
 function down(button){
  neutral()
  const session=controls()
  if(!session?.canSteer)return stop()
  const direction=button.dataset.step,room=session.state.room
  held={button,session}
  button.classList.add('pressed')
  session.nudge(direction)
  if(!held)return
  timer=setTimeout(()=>{
   if(controls()!==session||session.state.room!==room||!session.canSteer||session.path)return stop()
   held.repeat=true
   session.move(direction)
  },260)
 }
 pad.onpointerdown=e=>{
  const button=e.target.closest('[data-step]')
  if(!button||e.button!==0||pointer!=null)return
  button.setPointerCapture(e.pointerId)
  pointer=e.pointerId
  down(button)
 }
 pad.onpointermove=e=>{
  if(pointer!==e.pointerId)return
  const button=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-step]')
  if(!button)return neutral()
  if(button!==held?.button)down(button)
 }
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
  if(pointer===e.pointerId)stop()
 }
 pad.onclick=e=>{
  const session=controls()
  if(!session)return
  const button=e.target.closest('button')
  if(button?.dataset.step){
   if(!e.detail&&session.canSteer)session.nudge(button.dataset.step)
  }else if(button?.id==='interact'){
   stop()
   session.interactNearby()
  }
 }
 pad.oncontextmenu=e=>e.preventDefault()
 return {stop}
}
