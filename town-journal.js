import {inRailway} from './rail-story.js'
import {stationWords} from './gramophone.js'
import {results} from './town-results.js'

const key='wordsmith.marigold.joins.v1'
function browserStorage(){
 try{return globalThis.localStorage}catch{return null}
}

// Only discoveries persist. The puzzle, inventory and wedding callbacks
// belong to the current run. Previous editions may contain retired words.
export function discoveries(key,storage=browserStorage(),accept=()=>true){
 const found=new Set()
 function merge(){
  try{
   const saved=JSON.parse(storage?.getItem(key)??'[]')
   if(Array.isArray(saved))for(const word of saved)if(typeof word==='string'&&accept(word))found.add(word)
  }catch{/* A private window can still keep discoveries for this session. */}
 }
 merge()
 return {
  record(words){
   if(!words.some(word=>accept(word)&&!found.has(word)))return
   merge()
   for(const word of words)if(accept(word))found.add(word)
   try{storage?.setItem(key,JSON.stringify([...found]))}catch{/* Storage may be disabled. */}
  },
  read(filter=accept){
   merge()
   return [...found].filter(filter).reverse()
  }
 }
}

export function journal(storage=browserStorage()){
 const village=new Set(results),junction=new Set(stationWords)
 let possible=village
 const store=discoveries(key,storage,w=>village.has(w)||junction.has(w))
 return {
  get title(){return possible===junction?'Silver Junction':'Marigold Valley'},
  visit(room){
   possible=inRailway(room)?junction:village
  },
  observe(s){
   this.visit(s.room)
   this.record([...s.world.collectedWords.filter(w=>stationWords.includes(w)),...s.made])
  },
  record(words){store.record(words.filter(w=>possible.has(w)))},
  read(){
   const words=store.read(w=>possible.has(w))
   return {words,total:possible.size,remaining:possible.size-words.length}
  }
 }
}
