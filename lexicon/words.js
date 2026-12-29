import {senses} from './wordnet.js'
import {extra} from './extra.js'

// Browser builds evaluate this index once at build time. Keep negative
// overrides (e.g. ambiguous abstract words) identical to the full lexicon.
const words=new Set(Object.keys(senses))
for(const [word,sense] of Object.entries(extra)){
 if(sense)words.add(word)
 else words.delete(word)
}
export {words}
