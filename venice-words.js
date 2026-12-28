// Grammatical prefixes remain independent of noun recipes.
import {synonym} from './venice-synonyms.js'
import {materials,substantive,pace,heights,kings,swimmers} from './venice-rules.js'
export const wordActors={...swimmers,BEETLE:'dot',...Object.fromEntries(
 Object.entries(kings).map(([noun,king])=>[noun,king.actor])
)}
export const modifiers=new Set(['GIANT','MINIATURE','HUGE','MODEL','STONED','TRAVELLING',...materials,...Object.keys(heights),...Object.keys(pace)])
export const plainAdjective=word=>word.replace(/^SUPER /,'')
export const modifierFamily=trait=>{
 const plain=plainAdjective(trait)
 return ['FAST','HUGE','MODEL','STONED'].includes(plain)?synonym(plain):plain
}
// Membership is independent. A giant and a lump of gold are physical nouns.
export const isObject=word=>!!word&&(!modifiers.has(word)||Object.hasOwn(substantive,word))&&!['AIR','DIVING','SUPER'].includes(word)
// These compounds describe an occupant or a costume. The same relation
// drives both the grammar and the sprite, including newly made nouns.
export const combinations=new Map()
for(const creature of ['FISH','GOLDFISH']){
 for(const host of ['BOTTLE','TANK','CASE','SUIT','HORN','HEELS','DISH']){
  combinations.set(creature+' '+host,{creature,host})
 }
}
const closed=new Set(['SUPER GLUE','QUICK SILVER','GOLD FISH','SUIT CASE','CUP BOARD','STAR FISH','SUPER MODEL','SPRING BOARD','MEAT BALLS'])
const recipes=[...closed,'FISH BALLS','MEAT PIE','MERCURY THERMOMETER','SEA STAR','PIE DISH','AIR HORN','AIR TANK','DIVING BOARD','DIVING SUIT','DIVING BELL',...combinations.keys()]
const spelling=w=>closed.has(w)?w.replace(' ',''):w
const seams=new Map(recipes.map(w=>[spelling(w),w.split(' ')]))
export function parse(word=''){
 const words=word.split(' '),traits=[]
 while(words.length>1){
  if(words.length>2&&words[0]==='SUPER'&&modifiers.has('SUPER '+words[1]))
   traits.push(words.splice(0,2).join(' '))
  else if(modifiers.has(words[0]))traits.push(words.shift())
  else break
 }
 return {traits,base:words.join(' ')}
}
export const has=(word,adj)=>parse(word).traits.some(trait=>trait===adj||plainAdjective(trait)===adj)
export function join(a,b){
 if(closed.has(a+' '+b))return spelling(a+' '+b)
 if(a==='SUPER'&&modifiers.has('SUPER '+(parse(b).traits[0]??b)))return a+' '+b
 if(modifiers.has(a)){
  const {base,traits}=parse(b),kind=modifierFamily(a)
  if(!isObject(b)||modifierFamily(base)===kind||traits.some(x=>modifierFamily(x)===kind))return
  if([['HIGH','LOW'],['GIANT','MINIATURE'],materials].some(pair=>pair.includes(kind)&&traits.some(x=>pair.includes(modifierFamily(x)))))return
  return spelling(a+' '+b)
 }
 const {base,traits}=parse(a)
 if(traits.length&&combinations.has(base+' '+b)){
  return traits.reduceRight((noun,modifier)=>noun&&join(modifier,noun),base+' '+b)
 }
 const w=spelling(a+' '+b)
 if(seams.has(w))return w
}
export function split(word){
 if(seams.has(word))return seams.get(word)
 if(modifiers.has(word)&&word.startsWith('SUPER '))return ['SUPER',plainAdjective(word)]
 const {traits}=parse(word)
 if(traits.length)return [traits[0],word.slice(traits[0].length+1)]
}
export const lex={join,split}
