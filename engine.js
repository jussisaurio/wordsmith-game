import {senses} from './lexicon/wordnet.js'
import {extra} from './lexicon/extra.js'

import {normalize,spellingRules} from './spelling.js'
export {contains,join,splits,split,combinations} from './spelling.js'

export function createEngine(dictionary){
  const lookup=word=>Object.hasOwn(dictionary,word)?dictionary[word]:undefined
  function traits(word){
    const tags=lookup(normalize(word))?.[0]
    return tags?tags.split(' '):[]
  }

  return {
    ...spellingRules(lookup),traits,
    hasTrait:(word,tag)=>traits(word).includes(tag),
    describe:word=>lookup(normalize(word))?.[1]??'',
  }
}

export const {traits,hasTrait,describe} =
  createEngine(Object.assign(Object.create(null),senses,extra))
