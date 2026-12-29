import {book} from './dialogue.js'
import {parse} from './venice-words.js'
import {swimmers} from './venice-rules.js'

const {items,modifiers}=book.asides
function subject(noun){
 if(Object.hasOwn(swimmers,noun))return noun[0]+noun.slice(1).toLowerCase()
 const plural=/(^| )(BALLS|HEELS|MEATBALLS)$/.test(noun)
 return (plural?'these ':'this ')+noun.toLowerCase()
}
export function veniceAside({word}){
 if(Object.hasOwn(items,word))return items[word]
 const {traits,base}=parse(word)
 // Keep the noun in view even with a long chain of adjectives.
 return modifiers[traits[0]]?.replace('{item}',subject(base))??''
}
