import {renderScore} from '../score.js'

self.onmessage=({data:{score,id}})=>{
 try{
  const pcm=renderScore(score)
  self.postMessage({id,pcm},[pcm.buffer])
 }catch(error){
  self.postMessage({id,error:error.message})
 }
}
