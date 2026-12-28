import {turns,anchorText} from './dialogue-turns.js'
import {book} from './dialogue.js'
import {conversation} from './town-conversations.js'
// The same lines can play in response to a new word or to its physical form.
const {items:asides,scenery:sceneryAsides}=book.asides
const subjects={monochrome:'Grey lighthouse',lighthouse:'Lighthouse',rocks:'Rocks',ship:'Ship'}
export function itemLabel({word,subject}){
 return subject?word+' · '+(subjects[subject]??subject):word
}
export function inspectionAside({word,fixture}){
  return joke(word)||sceneryAsides[fixture]||''
}
export function joke(word) {
  return asides[word] ?? ''
}

export const titles = {
  hero:'Wordsmith',bartender:'Bartender',grower:'Iris · Gardener',pumpkin:'Prize pumpkin',tomato:'Tomato',officiant:'Officiant',chef:'Chef',tess:'Tess · Switch operator',mike:'Mike',porter:'Conductor',kit:'Kit',
  gull:'Gull',projectionist:'Projectionist',graves:'Mr Graves',nellPhoto:'Wedding photograph',nedPhoto:'Wedding photograph',nell:'Nell',ned:'Ned',portrait:'Class portrait',
  baker: 'Baker', keeper: 'Innkeeper', miller: 'Miller',
  photographer:'Photographer', gardener: 'Gardener', skipper: 'Skipper', pip: 'Pip', groom: 'Groom', mate: 'First mate'
}

// A speaker gets first refusal on a prop. Other props fall through to conversation.
export const isSpeaker=id=>Object.hasOwn(titles,id)
export const replies=book.village.replies
// Outcome captions are never voiced. Reactions alone say nothing about ownership.
export function failedOffer(id,word,reason,line){
 const reply=line?dialogue(id,line):reaction(id,word)||dialogue(id,book.village.fallback.decline)
 const text=reason==='declined'?reply.speaker+' won’t accept '+word+'.':word+' wasn’t delivered.'
 return {...reply,outcome:{kind:reason,word,text}}
}
export function reaction(id,word){
 const line=replies[id]?.[word]
 return line?dialogue(id,line):''
}
export function resolveTalk(s,id,word){
 const {lines,speaker,silent,cursor,voice}=conversation(s,id,word,replies)
 const result=dialogue(voice??id,...lines)
 return {reply:silent?{...result,speaker,silent}:result,cursor}
}
export function talk(s,id,word){
 return resolveTalk(s,id,word).reply
}

// The contact owns the offer, outcome and motion even if another actor speaks.
const actor=id=>({id,speaker:titles[id]})
export function appendDialogue(reply,...values){
 const lines=[...reply.lines]
 let actors=reply.actors?.slice()
 for(const value of values){
  for(const [id,line] of turns(reply.id,value)){
   if(id!==reply.id&&!actors)actors=lines.map(()=>actor(reply.id))
   actors?.push(actor(id))
   lines.push(line)
  }
 }
 return actors?{...reply,lines,actors}:{...reply,lines}
}
export function dialogue(id,...values){
 return appendDialogue({...actor(id),lines:[]},...values)
}
export const premise=book.village.opening.slice(0,2).filter(v=>!v.omit).map(anchorText).join(' ')
export const opening=dialogue('miller',...book.village.opening)
