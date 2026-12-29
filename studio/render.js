import {mixer,renderScore} from '../score.js'
const remix=mixer()

self.onmessage=({data:{score,id,once}})=>{
 try{
  const pcm=once?renderScore(score):remix(score)
  self.postMessage({id,pcm},[pcm.buffer])
 }catch(error){
  self.postMessage({id,error:error.message})
 }
}
