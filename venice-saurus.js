import {pack} from './town-world.js'
import {synonym} from './venice-synonyms.js'
import {ok} from './chapter-craft.js'
import {scenes} from './venice-lines.js'

export function rephrase(s,item){
 const word=synonym(item.word)
 if(!word){
  s.cancel()
  return ok('',null,{dialogue:scenes.precise})
 }
 const result=s.commit([[item,null],[word,pack]],'feast',word,{exchange:{from:item.word,to:word}})
 if(result.ok&&!s.flags.fed)s.stage({fed:true})
 return result
}
