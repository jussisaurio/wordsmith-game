import {results} from './town-results.js'

const key='wordsmith.marigold.joins.v1'
function browserStorage(){
 try{return globalThis.localStorage}catch{return null}
}

// Only discoveries persist. The puzzle, inventory and wedding callbacks
// belong to the current run. Previous editions may contain retired words.
export function journal(storage=browserStorage()){
 const possible=new Set(results),found=new Set()
 function merge(){
  try{
   const saved=JSON.parse(storage?.getItem(key)??'[]')
   if(Array.isArray(saved))for(const word of saved)if(possible.has(word))found.add(word)
  }catch{/* A private window can still keep discoveries for this session. */}
 }
 merge()
 return {
  record(words){
   if(!words.some(word=>possible.has(word)&&!found.has(word)))return
   merge()
   for(const word of words)if(possible.has(word))found.add(word)
   try{storage?.setItem(key,JSON.stringify([...found]))}catch{/* Storage may be disabled. */}
  },
  read(){
   merge()
   return {words:[...found].reverse(),total:possible.size,remaining:possible.size-found.size}
  }
 }
}
