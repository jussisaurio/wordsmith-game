import {stationWords} from './gramophone.js'
import {results} from './town-results.js'

const key='wordsmith.marigold.joins.v1'
function browserStorage(){
 try{return globalThis.localStorage}catch{return null}
}

// Only discoveries persist. The puzzle, inventory and wedding callbacks
// belong to the current run. Previous editions may contain retired words.
export function journal(storage=browserStorage()){
 const possible=new Set(results),found=new Set()
 const all=new Set([...results,...stationWords])
 function merge(){
  try{
   const saved=JSON.parse(storage?.getItem(key)??'[]')
   if(Array.isArray(saved))for(const word of saved)if(all.has(word))found.add(word)
  }catch{/* A private window can still keep discoveries for this session. */}
 }
 merge()
 return {
  visit(room){
   if(room==='station')for(const word of stationWords)possible.add(word)
  },
  hear(word){
   if(stationWords.includes(word))this.record([word])
  },
  record(words){
   if(!words.some(word=>possible.has(word)&&!found.has(word)))return
   merge()
   for(const word of words)if(possible.has(word))found.add(word)
   try{storage?.setItem(key,JSON.stringify([...found]))}catch{/* Storage may be disabled. */}
  },
  read(){
   merge()
   const words=[...found].filter(word=>possible.has(word)).reverse()
   return {words,total:possible.size,remaining:possible.size-words.length}
  }
 }
}
