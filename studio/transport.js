import {sampleRate} from '../synth.js'
import {scoreSeconds} from '../score.js'

export function transport(update,report){
 let noteCount,context,source,buffer,original,reference=false,playing=false,offset=0,began=0
 let duration=0,worker,pcm,revision=0,resumePending=false
 let rendering=false,queued
 const position=()=>playing?(offset+context.currentTime-began)%duration:offset
 function pause(){
  resumePending=false
  offset=position()
  source?.stop()
  source=null
  playing=false
  update()
 }
 function play(){
  const audio=reference?original:buffer
  if(!audio||playing)return
  context.resume().catch(e=>report(e.message,true))
  source=context.createBufferSource()
  source.buffer=audio
  source.loop=true
  const factor=audio.duration/duration
  source.playbackRate.value=factor
  const gain=context.createGain()
  gain.gain.value=reference ? .15 : 1
  source.connect(gain).connect(context.destination)
  began=context.currentTime
  source.start(began,offset*factor)
  playing=true
  update()
 }
 function seek(time){
  const resume=playing
  pause()
  offset=Math.max(0,Math.min(time,duration-.001))
  if(resume)play()
  else update()
 }
 function switchTo(useOriginal){
  if(useOriginal&&!original)return
  const resume=playing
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
 function render(score,reset=false){
  noteCount=score.tracks.reduce((n,t)=>n+t.notes.length,0)
  const id=++revision
  const resume=(playing||resumePending)&&!reset
  pause()
  resumePending=resume
  if(reset){reference=false;offset=0}
  const next=scoreSeconds(score)
  if(duration)offset*=next/duration
  duration=next
  buffer=null
  pcm=null
  update()
  report('Rendering…')
  // Keep at most one outstanding render and the newest pending edit.
  if(rendering){queued={id,score};return}
  if(!worker){
   worker=new Worker(new URL('./render.js',import.meta.url),{type:'module'})
   worker.onerror=event=>{
    worker.terminate()
    worker=queued=undefined
    rendering=resumePending=false
    report(event.message,true)
   }
   worker.onmessage=({data})=>{
    if(queued){
     worker.postMessage(queued)
     queued=undefined
     return
    }
    rendering=false
    if(revision!==data.id)return
    if(data.error){
     resumePending=false
     return report(data.error,true)
    }
    ready(data.pcm)
   }
  }
  rendering=true
  worker.postMessage({id,score})
 }
 function ready(data){
  context??=new AudioContext()
  pcm=data
  buffer=context.createBuffer(1,pcm.length,sampleRate)
  buffer.copyToChannel(pcm,0)
  report(noteCount+' notes · 24 kHz')
  if(resumePending){resumePending=false;play()}
  else update()
 }
 return {play,pause,seek,render,switchTo,loadReference,position,
  get pcm(){return pcm},
  get playing(){return playing},
  get duration(){return duration},
  get original(){return reference},
  get hasOriginal(){return !!original}
 }
}
