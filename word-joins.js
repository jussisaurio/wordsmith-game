import {join} from './spelling.js'

// Preserve the actual seam and the identity of photographed subjects.
export function components(item,split){
 return item?.parts??(item&&split(item.word)?.map(word=>({word})))
}
export function splitPlan(item,parts,destination){
 if(!parts)return false
 const edits=[[item,null]]
 for(const [index,part] of parts.entries()){
  const at=destination(part,index,edits)
  if(!at)return false
  edits.push([part.word,at,part.parts,part.subject])
 }
 return edits
}
// Stable choices for either input order. Closed spellings lead the menu.
export function possibleJoins(a,b,make=join){
 return [...new Set([make(a,b),make(b,a)].filter(Boolean))].sort((x,y)=>x.length-y.length||x.localeCompare(y,'en'))
}
export const combination=(a,b)=>possibleJoins(a,b)[0]??null
export function composed(word,at,a,b,make=join){
 const parts=make(a.word,b.word)===word?[a,b]:[b,a]
 return [word,at,parts]
}
