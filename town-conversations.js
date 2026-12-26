import {replacement,storyPhase,substituted} from './wedding-cast.js'
import {engages} from './mill-power.js'
import {kitchen,mill,wedding} from './town-rules.js'
import {square} from './town-world.js'
import {beeTarget,nearby,deckStations,material,carriedIngredient,supplied,ready} from './town-process.js'

// Conversation state is derived from the world on each visit. Only the cursor
// for the last topic is remembered. Showing a word never advances that cursor.
const reception={
 pip:[
  'I had to take the broom’s tie off to get his ring on.',
  'I saved you a seat next to me. And a very big slice.'
 ],
 skipper:[
  'That pear’s been my first mate for twelve years. Still calls me sir.',
  'He rolls out of his bunk in rough weather. Sleeps right through it.'
 ],
 keeper:[
  'The pear left his hat here again. Good thing he owns two.',
  'I put a pillow on either side of him now. Saves a nasty bump in the night.'
 ],
 gardener:[
  'The pear grew up in this orchard. His mum’s the tall one on the left.',
  'He comes home every spring to see her bloom.'
 ],
 baker:[
  'I made the broom’s first birthday cake. His mother wouldn’t let me light the candle.',
  'How did Pip like the cake?'
 ],
 miller:[
  'The broom worked here before he met Pip. You could eat off that floor.',
  'Did anyone save me a slice?'
 ]
}

// The phase can replace a greeting or a class of item reactions. Everyday
// interactions (for instance showing the innkeeper a teacup) stay available.
const phases={
 preparation:{},
 negative:{
  isolated:true,
  exchanges:{
   groom:['Where’s Pip? She was holding my hand.', 'I could see her through the glass. She was dancing with a broom.'],
   mate:['There’s a pear on my ferry. Wearing my hat.', 'Who did he put in your place?']
  }
 },
 reception:{
  remarks:reception,
  reactions:{
   [wedding.recipient]:[
    {tag:'dessert',line:'More cake? I knew I could count on you.'}
   ]
  }
 }
}

const topics={
 baker:{
  hauling:['Very grand. My first wedding cake went by mule.', 'The mule ate the roses.'],
  here:['You baked that yourself. I’m almost out of a job.'],
  baked:['I’m still finding icing in my shoes.'],
  baking:['Smells like a wedding.']
 },
 keeper:{
  awake:['The first mate’s up! I can finally hear the mice arguing over the bill.'],
  stirring:['There goes his nose. The rest of him usually takes a little longer.'],
  refused:['One sniff and straight back to sleep. Even in his dreams he’s a picky eater.'],
  sleeping:['The ferry’s first mate asked me to wake him. I’ve been shouting since dawn.',
   'He can tell what’s for breakfast in his sleep. His nose gives him away.']
 },
 miller:{
  milled:['Give Pip my best.'],
  latched:['Ah, there’s that lovely racket!'],
  slack:['That wheel won’t pull my belt tight.'],
  slipping:['Lovely spin. The belt’s still slack, so the millstones aren’t turning.'],
  waiting:['Pip’s flour? I’m behind on that order.']
 },
 gardener:{
  distracted:['They haven’t noticed the missing honeycomb yet.'],
  missing:['They’re counting the empty cells. This could take a while.'],
  busy:['There goes the entire guard. Not one of them stayed behind.'],
  idle:['At my wedding, every bee in that hive came to sit on my flowers.',
   'I should have shaken them off before I threw the flowers.']
 },
 skipper:{
  absent:['We can’t leave. My first mate hasn’t shown up.'],
  arrived:['The cake made it to the island in better shape than I did.'],
  island:['Here we are. I’ll be here if you need a ride back.'],
  aboard:['That cake takes up four seats.', 'Nobody sneeze till we make land.'],
  ashore:['Is that cake waiting for another ferry?'],
  ready:['My crew’s aboard. Beautiful day for a wedding.', 'I married at sea. We still wave at the spot.']
 },
 mate:{idle:['I was awake. I heard myself snoring.', 'I love weddings. They always save me a slice.']},
 groom:{idle:['I practised my vows on a gull. It accepted.', 'If you see it coming, cough.']},
 pip:{
  arrived:['There’s my cake! It’s beautiful.'],
  waiting:['There you are! Where’s the wedding cake?', 'Forty guests. Forty forks. No wedding cake.']
 }
}

function kitchenWelcome(s){
 const greeting=carriedIngredient(s,kitchen.input)
  ?'Nice batter.'
  :'Pip says you’re baking the cake yourself. Brave woman.'
 const oven=s.heat?'The oven’s hot.':s.ignition?'The oven’s still cold.':'Haven’t lit the oven yet.'
 const flour=ready(s)||carriedIngredient(s,mill.product)
 const butter=supplied(s)||carriedIngredient(s,kitchen.supply)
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
 const phase=storyPhase(s)
 const script=phases[phase]
 const speaker=replacement(id,substituted(s))
 if(speaker)return {lines:['…'],speaker,silent:true}
 if(word&&!script.isolated){
  const match=script.reactions?.[id]?.find(({tag})=>s.world.catalog.has(word,tag))
  const reply=match?.line??replies[id]?.[word]
  if(reply)return {lines:[reply]}
 }
 const lines=script.exchanges?.[id]
 if(lines)return {lines,cursor:{topic:phase,index:0}}
 const greeting=script.remarks?.[id]
 if(greeting)return remark(s,id,phase,greeting)
 const topic=topicFor[id]?.(s)??'idle'
 if(topic==='welcome')return {lines:kitchenWelcome(s)}
 if(!topics[id])return {lines:['Lovely day for it.']}
 return remark(s,id,topic,topics[id][topic])
}
