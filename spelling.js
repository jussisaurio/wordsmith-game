import {words} from './lexicon/words.js'

export function normalize(value){
  if(typeof value !== 'string')return ''
  const word=value.trim().replace(/\s+/g,' ')
  return /^[a-z]+(?:[ -][a-z]+)*$/i.test(word)?word.toUpperCase():''
}

// The vocabulary contains words, not recipes. Every spelling that can be
// partitioned into two known words is a possible transformation.
export function spellingRules(lookup){
  const contains=word=>!!lookup(normalize(word))

  function join(a,b){
    const left=normalize(a),right=normalize(b)
    if(!lookup(left)||!lookup(right))return null
    for(const separator of ['',' ','-']){
      const candidate=left+separator+right
      if(lookup(candidate))return candidate
    }
    return null
  }

  function splits(value){
    const word=normalize(value)
    if(!lookup(word))return []
    const results=[]
    for(let i=1;i<word.length;i++){
      const left=word.slice(0,i)
      if(!lookup(left))continue
      const right=word.slice(i+Number(word[i]===' '||word[i]==='-'))
      if(lookup(right)&&join(left,right)===word)results.push([left,right])
    }
    return results
  }

  // Distinct tile indices matter: a second copy permits e.g. CAN + CAN.
  function combinations(words){
    const options=new Map()
    const tiles=words.map(normalize)
    for(const [i,left] of tiles.entries()){
      for(const [j,right] of tiles.entries()){
        if(i===j)continue
        const word=join(left,right)
        if(word)options.set(left+'|'+right,{left,right,word})
      }
    }
    return [...options.values()]
  }

  return {contains,join,splits,combinations,split:word=>splits(word)[0]??null}
}

export const {contains,join,splits,split,combinations}=spellingRules(word=>words.has(word))
