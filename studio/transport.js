import {stereoBuffer} from '../chamber.js'
import {scoreSeconds} from '../score.js'

export function transport(update,report,{level=()=>1,referenceLevel=.15,album=false}={}){
 let noteCount,context,source,buffer,original,reference=false,playing=false,offset=0,began=0
 let duration=0,worker,pcm,revision=0,resumePending=false
 let rendering=false,queued,output,master
 const position=()=>playing?(offset+context.currentTime-began)%duration:offset
 function pause(){
  resumePending=false
  offset=position()
  if(source){
   const t=context.currentTime
   output.gain.setTargetAtTime?.(0,t,.003)
   source.stop(t+.02)
  }
  source=null
  playing=false
  update()
 }
 function unlock(){
  context??=new AudioContext()
  context.resume().catch(e=>report(e.message,true))
  return context
 }
 function play(){
  if(playing)return
  unlock()
  const audio=reference?original:buffer
  if(!audio){
   resumePending=rendering
   update()
   return
  }
  source=context.createBufferSource()
  source.buffer=audio
  source.loop=true
  const factor=audio.duration/duration
  source.playbackRate.value=factor
  output=context.createGain()
  output.gain.value=0
  const volume=reference?referenceLevel:level()
  if(output.gain.setTargetAtTime)output.gain.setTargetAtTime(volume,context.currentTime,.003)
  else output.gain.value=volume
  source.connect(output).connect(context.destination)
  began=context.currentTime
  source.start(began,offset*factor)
  playing=true
  update()
 }
 function seek(time){
  const resume=playing||resumePending
  pause()
  offset=Math.max(0,Math.min(time,duration-.001))
  if(resume)play()
  else update()
 }
 function switchTo(useOriginal){
  if(useOriginal&&!original)return
  const resume=playing||resumePending
  pause()
  reference=useOriginal
  if(resume)play()
  else update()
 }
 async function loadReference(url){
  if(original||!url)return
  context??=new AudioContext()
  const response=await fetch(url)
  if(!response.ok)throw Error('Could not load original audio')
  original=await context.decodeAudioData(await response.arrayBuffer())
  update()
 }
 function failed(error){
  worker?.terminate()
  worker=queued=undefined
  rendering=resumePending=false
  update()
  report(error.message,true)
 }
 function post(message){
  try{
   rendering=true
   worker.postMessage(message)
  }catch(error){failed(error)}
 }
 function render(score,reset=false){
  noteCount=score.tracks.reduce((n,t)=>n+t.notes.length,0)
  const id=++revision
  // In the listening room, switching stems keeps the old audio playing
  // while a replacement is prepared. Only the current master is retained.
  const next=scoreSeconds(score)
  const live=album&&!reset&&duration===next
  if(!live){
   const resume=(playing||resumePending)&&!reset
   pause()
   resumePending=resume
   if(reset){reference=false;offset=0;master=undefined}
   if(duration)offset*=next/duration
   duration=next
   buffer=null
  }
  pcm=null
  queued=undefined
  if(album&&score===master?.score){
   ready(master.pcm,master.audio)
   return
  }
  update()
  report('Rendering…')
  const job={id,score,once:album,save:album&&reset}
  if(rendering){queued=job;return}
  if(!worker){
   try{
    worker=new Worker(new URL('./render.js',import.meta.url),{type:'module'})
   }catch(error){failed(error);return}
   worker.onerror=failed
   worker.onmessage=({data})=>{
    const completed=current
    rendering=false
    if(queued){
     current=queued
     queued=undefined
     post(current)
     return
    }
    if(revision!==data.id)return
    if(data.error)return failed(new Error(data.error))
    try{
     ready(data.pcm)
     if(completed.save)master={score:completed.score,pcm,audio:buffer}
    }catch(error){failed(error)}
   }
  }
  current=job
  post(job)
 }
 let current
 function ready(data,audio){
  context??=new AudioContext()
  const next=audio??stereoBuffer(context,data)
  const resume=playing||resumePending
  if(playing)pause()
  pcm=data
  buffer=next
  report(noteCount+' notes · 24 kHz stereo')
  if(resume){resumePending=false;play()}
  else update()
 }
 return {unlock,play,pause,seek,render,switchTo,loadReference,position,
  get pending(){return resumePending},
  get pcm(){return pcm},
  get playing(){return playing},
  get duration(){return duration},
  get original(){return reference},
  get hasOriginal(){return !!original}
 }
}
