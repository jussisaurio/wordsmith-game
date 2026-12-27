import {junctionExchange} from './rail-story.js'
import {replacement,storyPhase,substituted} from './wedding-cast.js'
import {engages} from './mill-power.js'
import {kitchen,mill,wedding} from './town-rules.js'
import {square} from './town-world.js'
import {beeTarget,nearby,deckStations,material,presentIngredient} from './town-process.js'

// Conversation state is derived from the world on each visit. Only the cursor
// for the last topic is remembered. A distinct item reaction leaves that cursor alone.
export const reception={
 pip:[
  'I had to take the broom’s tie off to get his ring on.',
  'I saved you a seat next to me. And a very big slice.'
 ],
 skipper:[
  'That pear’s been my first mate for twelve years. Still calls me sir.',
  'That cutlass you made me still holds an edge. Twelve years I’ve had it.'
 ],
 keeper:[
  'The pear always asks for a room with a flat floor.',
  'I put a pillow on each side of the pear so he won’t roll out of bed.'
 ],
 gardener:[
  'The pear grew up in this orchard. His mum’s the tall one on the left.',
  'The pear comes home every spring to see his mum bloom.'
 ],
 baker:[
  'I made the broom’s first birthday cake. His mother wouldn’t let me light the candle.',
  'Did Pip like your cake? I’ve been dying to ask.'
 ],
 miller:[
  'The broom worked here before he met Pip. You could eat off that floor.',
  'Pip used to come for flour with a bucket bigger than she was. I’d carry it home. With her in it.'
 ]
}

const phases={
 preparation:{},
 negative:{
  isolated:true,
  exchange:junctionExchange
 },
 reception:{remarks:reception,isolated:true}
}

export const topics={
 baker:{
  hauling:['My first wedding cake went by mule. The mule ate the roses.'],
  here:['I’d have done the top a little… Oh, leave it. It’s lovely.'],
  baked:['I’d give a week’s takings to see Pip’s face at the first bite.'],
  baking:['Oh, that smell. I wish I could take the credit.']
 },
 keeper:{
  awake:['The first mate’s up! I can finally hear the mice arguing over the bill.'],
  stirring:['His nose is awake. That’s a start.'],
  refused:['One sniff and straight back to sleep. Even in his dreams he’s a picky eater.'],
  sleeping:['The ferry’s first mate asked me to wake him at dawn. I’ve shouted myself hoarse.',
   'We had a thunderstorm last night. The first mate snored right back at it.']
 },
 miller:{
  milled:['If Pip asks about the delay, it was my fault.'],
  latched:['Ah, there’s that lovely racket!'],
  slack:['I’ve never run the mill with a wheel like that.'],
  slipping:['Lovely spin. The belt’s still slack, so the millstones aren’t turning.'],
  waiting:['I promised the baker Pip’s flour by breakfast. Yesterday’s breakfast.']
 },
 gardener:{
  distracted:['The bees haven’t noticed the missing honeycomb yet. I’m going to get the blame.'],
  missing:['The bees are counting the empty cells. This could take a while.'],
  busy:['The bees have left the hive unguarded. First break they’ve had all day.'],
  idle:['I’ve been invited to the wedding. The bees haven’t.',
   'I used to run this orchard. These days the bees let me pick the apples.']
 },
 skipper:{
  absent:['We can’t leave without my first mate. He’s late. He’s never late.'],
  arrived:['The cake made it to the island in better shape than I did.'],
  island:['Here we are. I’ll be here if you need a ride back.'],
  aboard:['That cake takes up four seats.', 'Nobody sneeze till we make land.'],
  ashore:['Is that cake waiting for another ferry?'],
  ready:['My crew’s aboard. I knew my first mate would make it.', 'I married at sea. We still wave at the spot.']
 },
 mate:{idle:['I was awake. I heard myself snoring.', 'I love weddings. They always save me a slice.']},
 groom:{idle:['I practised my vows on a gull. It accepted.',
  'My knees are knocking. Then Pip looks at me and I’m all right for a bit.']},
 pip:{
  arrived:['There’s my cake! Oh, I wish Mum could see it.'],
  waiting:['Oh, I’m glad you’re here. Where’s the wedding cake?', 'Forty guests. Forty forks. No wedding cake. I’ve counted the forks three times.']
 }
}

function kitchenWelcome(s){
 const greeting=presentIngredient(s,kitchen.input)
  ?'That’s a lovely batter. I’d have sworn it was mine.'
  :'Pip says you’re baking the cake yourself. I’ve promised her I won’t interfere.'
 const oven=s.heat?'The oven’s hot.':s.ignition?'The oven’s still cold.':'Haven’t lit the oven yet.'
 const flour=presentIngredient(s,mill.product)
 const butter=presentIngredient(s,kitchen.supply)
 const missing=[!flour&&'flour',!butter&&'butter'].filter(Boolean)
 const lines=[greeting,'Kitchen’s yours. '+oven]
 if(missing.length)lines.push('I’m out of '+missing.join(' and ')+', though.')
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
 if(!topics[id])return {lines:['Lovely day for it.']}
 return remark(s,id,topic,topics[id][topic])
}
