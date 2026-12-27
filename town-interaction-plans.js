// An action can only be offered once its entire ownership change is valid.
// No mutations, dialogue visits or discoveries until the player commits.
import {square} from './town-world.js'

export function overlapsPlayer(s,[ref,at]){
 const word=typeof ref==='string'?ref:ref.word
 return at===square(s.room,s.pos)&&s.world.catalog.has(word,'obstacle')
}
export function plan(s,verb,edits,after,preview){
 if(edits?.some(edit=>overlapsPlayer(s,edit)))return
 const publish=edits&&s.world.prepare(edits)
 if(edits&&!publish)return
 const commit=()=>{
  if(publish&&!publish())return false
  return after?after():''
 }
 return {verb,commit,...preview}
}
export function result(word,material){
 const load=material?{material,amount:1}:null
 return {word,load,label:load?word+' holds '+material:word}
}
export function options(...actions){
 const available=new Map()
 for(const action of actions){
  if(!action)continue
  const key=available.has(action.verb)?action.verb+'#'+available.size:action.verb
  available.set(key,action)
 }
 return available
}
export function describe(actions){
 return [...actions].map(([key,{commit,...outcome}])=>({key,...outcome}))
}
export function choose(actions,verb){
 const implicit=!verb||verb==='use'||verb==='place'
 // A programmatic command must resolve ambiguity just as a player does.
 if(implicit&&actions.size!==1)return false
 const selected=implicit?actions.values().next().value:actions.get(verb)
 return selected?selected.commit():false
}
