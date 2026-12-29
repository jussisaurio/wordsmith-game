// Synthetic vocabulary, independent of how many copies can be held together.
// A left operand is a source fragment or a modifier. The right operand can
// itself be a compound, so keep expanding it until no new spelling appears.
import {pairs,synonym} from '../venice-synonyms.js'
import {stock} from '../venice-map.js'
import {kings,prize,repairSteps} from '../venice-rules.js'
import {lex,modifiers,modifierFamily,combinations,parse} from '../venice-words.js'

export function auditVeniceWords({join,split}=lex){
 const rewards=[...Object.values(kings).map(k=>k.gift),...repairSteps.map(s=>s.output),prize].filter(Boolean)
 const words=new Set([...Object.values(stock),...rewards,...modifiers,...pairs.flat()]),failures=[]
 for(const word of words){
  if(synonym(word)&&synonym(synonym(word))!==word)failures.push({word,reason:'irreversible synonym'})
  const parts=split(word)
  if(!parts)continue
  if(join(...parts)!==word)failures.push({word,parts,reason:'split did not rejoin'})
  for(const part of parts)words.add(part)
 }
 const lefts=[...new Set([...words,...[...combinations.values()].map(c=>c.creature)])]
 // Expand each unordered set of modifiers once per leading modifier.
 // The next join depends on the head and occupied families, not internal order.
 const states=new Set(),prefixes=[...modifiers,'SUPER']
 let joins=0
 for(const right of words){
  const parsed=parse(right)
  const state=[parsed.base,parsed.traits[0],...parsed.traits.map(modifierFamily).sort()].join(':')
  if(states.has(state))continue
  states.add(state)
  for(const left of parsed.traits.length?prefixes:lefts){
   const word=join(left,right)
   if(!word)continue
   joins++
   const parts=split(word)
   // A modified occupant can be inserted as a unit. The item tree keeps
   // that seam, while a bare spelling splits its outer adjective first.
   const nested=parse(left).traits.length&&combinations.has(parse(left).base+' '+right)
   // SUPER modifies the leading adjective, which then detaches as one phrase.
   const leading=left==='SUPER'&&parse(right).traits[0]
   const expected=leading?['SUPER '+leading,right.slice(leading.length+1)]:nested?lex.split(word):[left,right]
   if(parts?.[0]!==expected[0]||parts?.[1]!==expected[1]){
    failures.push({word,left,right,parts,reason:'join did not split at its seam'})
    continue
   }
   words.add(word)
   if(parsed.traits.length>modifiers.size)throw Error('Unbounded modifier stack')
  }
 }
 // The ordinary expansion joins modifiers on the left. Also try building
 // each occupied object in the opposite order, starting with a dressed animal.
 for(const left of words){
  const {base,traits}=parse(left)
  if(!traits.length)continue
  for(const [compound,{creature,host}] of combinations){
   if(base!==creature)continue
   const expected=[...traits,compound].join(' ')
   const word=join(left,host)
   joins++
   if(word!==expected)failures.push({word,left,right:host,expected,reason:'occupant lost its modifiers'})
  }
 }
 const forms=new Set([...words].map(word=>{
  const {base,traits}=parse(word)
  return [base,...traits.sort()].join(':')
 }))
 return {words,joins,forms,failures}
}
