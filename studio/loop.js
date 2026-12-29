import {stereoBuffer} from '../chamber.js'
import {mix} from '../town-mix.js'

// The music controller sees one track regardless of its source. Synthesize
// the loop once off the UI thread, then retire the worker and its track cache.
export function scoreTrack(score,unlock){
 let buffer,worker,context,output,source,started,volume=mix.music
 let offset=0,paused=true
 function start(){
  if(paused||source||!buffer)return
  source=context.createBufferSource()
  source.loop=true
  source.buffer=buffer
  source.connect(output)
  started=context.currentTime
  source.start(0,offset)
 }
 function release(){
  worker?.terminate()
  worker=null
 }
 function prepare(){
  worker=new Worker(new URL('./render.js',import.meta.url),{type:'module'})
  worker.onmessage=({data})=>{
   release()
   if(data.error){failed(data.error);return}
   buffer=stereoBuffer(context,data.pcm)
   start()
  }
  worker.onerror=e=>{release();failed(e.message)}
  worker.postMessage({id:1,score,once:true})
 }
 function failed(message){
  paused=true
  console.warn('Cannot render '+score.title,message)
 }
 return {
  get paused(){return paused},
  get volume(){return volume},
  set volume(value){
   volume=value
   if(output)output.gain.setTargetAtTime(value/mix.music,context.currentTime,.009)
  },
  async play(){
   context=unlock()
   if(!context)return
   if(!output){
    output=context.createGain()
    // Performance gains are authored at playback level, including headroom.
    output.gain.value=volume/mix.music
    output.connect(context.destination)
   }
   paused=false
   if(!buffer&&!worker){
    try{prepare()}catch(error){release();paused=true;throw error}
   }
   start()
  },
  pause(){
   paused=true
   if(!source)return
   offset=(offset+context.currentTime-started)%buffer.duration
   source.stop()
   source=null
  }
 }
}
