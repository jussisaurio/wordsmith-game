import {book} from './dialogue.js'
import {junctionExchange} from './rail-story.js'
import {replacement,storyPhase,substituted} from './wedding-cast.js'
import {engages} from './mill-power.js'
import {kitchen,mill,wedding} from './town-rules.js'
import {square} from './town-world.js'
import {beeTarget,nearby,deckStations,material,presentIngredient} from './town-process.js'

// Conversation state is derived from the world on each visit. Only the cursor
// for the last topic is remembered. A distinct item reaction leaves that cursor alone.
export const {reception,topics}=book.village
const phases={
 preparation:{},
 negative:{
  isolated:true,
  exchange:junctionExchange
 },
 reception:{remarks:reception,isolated:true}
}

function kitchenWelcome(s){
 const script=book.village.kitchen
 const greeting=presentIngredient(s,kitchen.input)?script.batter:script.welcome
 const oven=s.heat?script.hot:s.ignition?script.cold:script.unlit
 const flour=presentIngredient(s,mill.product)
 const butter=presentIngredient(s,kitchen.supply)
 const missing=[!flour&&'flour',!butter&&'butter'].filter(Boolean)
 const lines=[greeting,oven]
 if(missing.length)lines.push(script.missing.replace('{ingredients}',missing.join(' and ')))
 return lines
}

// A passenger can see a cake on the deck or in a parked cart. Baking it
// elsewhere or carrying a different dessert doesn't put it in this scene.
function weddingScene(s){
 const order=s.deliveries.find(d=>d.recipient===wedding.recipient)??wedding
 const tag=s.bindings.get(square(order.room,order.table))?.f.receive
 const carriesCake=item=>!!item&&!!tag&&s.world.catalog.has(material(s,item).word,tag)
 const hauling=carriesCake(s.towed)
 const here=hauling||Object.keys(s.objects[s.room]??{}).some(n=>carriesCake(s.world.at(square(s.room,n))))
 const ferry=s.bindings.get(square(s.room,s.sites[s.room].boat))?.f
 const aboard=hauling||!!ferry?.deck&&deckStations(s,ferry).some(({cargo})=>carriesCake(cargo))
 return {here,hauling,aboard,atWedding:s.room===order.room}
}

// Each speaker only evaluates facts relevant to their own surroundings.
const topicFor={
 baker(s){
  const scene=weddingScene(s)
  if(scene.hauling)return 'hauling'
  if(scene.here)return 'here'
  if(s.baked)return 'baked'
  return s.baking?'baking':'welcome'
 },
 keeper(s){
  if(s.awake)return 'awake'
  if(s.journey||s.sniff)return 'stirring'
  const bed=s.sites[s.room].bed
  const f=s.bindings.get(square(s.room,bed))?.f
  return f?.sniff&&nearby(s,s.room,bed,f.sniff,f.radius)!=null?'refused':'sleeping'
 },
 miller(s){
  if(s.milled)return 'milled'
  if(s.mill.latched)return 'latched'
  if(s.drive&&!engages(s.drive))return s.mill.attempted?'slipping':'slack'
  return 'waiting'
 },
 gardener(s){
  const hive=s.sites[s.room].hive
  const busy=hive!=null&&beeTarget(s,hive)!=null
  if(hive!=null&&!s.world.at(square(s.room,hive)))return busy?'distracted':'missing'
  return busy?'busy':'idle'
 },
 skipper(s){
  if(!s.crewReady)return 'absent'
  const scene=weddingScene(s)
  if(scene.atWedding)return scene.here?'arrived':'island'
  if(scene.aboard)return 'aboard'
  return scene.here?'ashore':'ready'
 },
 pip:s=>weddingScene(s).here?'arrived':'waiting'
}

function remark(s,id,topic,choices){
 const last=s.conversations[id]
 const index=last?.topic===topic?(last.index+1)%choices.length:0
 return {lines:[choices[index]],cursor:{topic,index}}
}

export function conversation(s,id,word,replies){
 // Item reactions return without advancing the conversation. Everything
 // else follows the ordinary talk path, including any travel choices.
 const phase=storyPhase(s)
 const script=phases[phase]
 const speaker=replacement(id,substituted(s))
 if(speaker)return {lines:['…'],speaker,silent:true}
 if(word&&!script.isolated){
  const reply=replies[id]?.[word]
  if(reply)return {lines:[reply]}
 }
 const exchange=script.exchange?.(s,id,word)
 if(exchange)return exchange
 const greeting=script.remarks?.[id]
 if(greeting)return remark(s,id,phase,greeting)
 const topic=topicFor[id]?.(s)??'idle'
 if(topic==='welcome')return {lines:kitchenWelcome(s)}
 if(!topics[id])return {lines:[book.village.fallback.greeting]}
 return remark(s,id,topic,topics[id][topic])
}
