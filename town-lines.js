import {engages} from './mill-power.js'
import {kitchen,mill,wedding} from './town-rules.js'
import {square} from './town-world.js'
import {beeTarget,nearby,deckStations,material,carriedIngredient,supplied,ready} from './town-process.js'
// The same lines can play in response to a new word or to its physical form.
const asides = {
  'BUTTER CRACKER': 'I dropped it. Butter side down. Both times.',
  'WATER CRACKER': 'They’ve baked all the excitement out of it.',
  'HONEY CRACKER': 'I tried to shake off the crumbs. Now they’re on my other hand.',
  'HONEY BUTTER': 'Somewhere a bee and a cow are splitting the royalties.',
  'HONEY BUTTER CRACKER': 'That took considerably longer to make than to eat.',
  'BUTTER TEA': 'I’ve got a yellow moustache. I didn’t have a moustache.',
  'HONEY TEA': 'I can stand the spoon up in it.',
  'FLOWER TEA': 'Grandma used to drink this straight from the vase.',
  'ROCK TEA': 'I chipped a tooth on the last sip.',
  'HONEYCOMB CAKE': 'The holes are very evenly baked.',
  'CAKE BAR': 'I’ll have a slice. Make it a double.',
  'FIRECRACKER FLOWER': 'The florist insists it went off by itself.',
  'TEA FLOWER': 'A cup of tea, several months early.',
  'ROCK FLOUR': 'There’s hardly any millstone left.',
  'WOOD FLOUR': 'The baker calls it sawdust. So does the carpenter.',
  'WOODCRACKER': 'He’s doing a lovely job on the furniture.',
  'FLYROCK': 'I ducked. It’s still up there.',
  'WATER BOWL': 'I put it down and immediately felt responsible for a dog.',
  'FIRE BOWL': 'I think the soup’s done.',
  'FIRE PAN': 'I’m going to need a longer handle.',
  'TEA BAR': 'The barman just cut me off. It’s past my bedtime.',
  'WATER BAR': 'I asked for a glass. They sent a civil engineer.',
  FLOWERBED: 'Best to let sleeping daisies lie.',
  FIRECRACKER: 'Pip ordered a quiet wedding. Mum ordered these.',
  CRACKER: 'One bite. Three hundred crumbs.',
  TEACUP: 'Pinkie up. Tea down my shirt.',
  WATER: 'Tastes like the coins at the bottom of the fountain.',
  HONEYCOMB: 'A tiny hotel with honey in every room.',
  ROCK: 'Pip gave me this when we were six. I think she meant to miss.',
  WHEELBARROW: 'One wheel. Two handles. Apparently I’m the horse.',
  BOWL: 'Nobody volunteers to lick it until the very end.',
  PAN: 'Dad’s first pancake is still stuck to the bottom.',
  FLY: 'He’s washed his hands about forty times. I still have doubts.',
  FLOUR: 'One small sneeze and everyone in town gets a dusting.',
  CAKE: 'Pip always asks for a corner piece. It’s a round cake.',
  FIRE: 'I used to have two eyebrows.',
  WOOD: 'A very short tree.',
  FLOWER: 'Pip used to tuck these behind my ears. Sometimes with the bee still in.',
  BED: 'Just looking at it, I’ve lost half an hour.',
  HONEY: 'I can’t get my fingers apart.',
  COMB: 'One tooth missing. That makes two of us.',
  WHEEL: 'I’d reinvent it, but I’m busy today.',
  BARROW: 'So that’s where the squeak came from.',
  BAR: 'I put it in my pocket. My trousers fell down.',
  ROW: 'Finally got my ducks in a row.',
  'WATER BED': 'I roll over. A small wave breaks on the far pillow.',
  WATERWHEEL: 'The river does all the work. The miller gets paid.',
  'ROCK CAKE': 'I think that was a currant. I’m afraid to bite down.',
  BUTTERFLY: 'I’ve never seen butter land on its feet before.',
  BUTTERFLOWER: 'A helpful bee has already brought toast.',
  PANCAKE: 'Breakfast, ironed flat.',
  FIREWATER: '♪ Whiskey innnn the jar-o! ♪',
  FIREFLY: 'He blinks with the wrong end.',
  'FIRE-WHEEL': 'Pretty. I nearly threw water on it.',
  CUPCAKE: 'Just big enough for a wedding of one.',
  CUPFLOWER: 'There’s a beetle in there having a very elegant bath.',
  BEDROCK: 'The firmest mattress in town.',
  BEDPAN: 'At last, something that wasn’t on the wedding list.',
  'HONEY CAKE': 'The bees have done the lettering. All it says is B.',
  'BAR FLY': 'He says he can quit any time. Then he orders another drop.',
  BARBED: 'Half my trousers are still on it.',
  'WATER BUTTERCUP': 'A tiny frog is using it as an umbrella.',
  'BUTTERFLY FLOWER': 'I’ve been waiting ten minutes for it to fly away.',
}
export function joke(word) {
  return asides[word] ?? ''
}

const titles = {
  baker: 'Baker', keeper: 'Innkeeper', miller: 'Miller',
  gardener: 'Gardener', skipper: 'Skipper', pip: 'Pip', groom: 'Groom', mate: 'First mate'
}

// A speaker gets first refusal on a prop. Other props fall through to conversation.
export const isSpeaker=id=>Object.hasOwn(titles,id)
const replies = {
  baker: {
    FLY: 'He’s on the payroll. We pay him in crumbs.',
    BUTTERFLY: 'That’s the first time I’ve seen him dressed for work.',
    FLOWER: 'I asked for flour once and got twelve roses.',
    PAN: 'Mum used to bang one of those when dinner was ready.',
    BEDPAN: 'Out.',
    FIREWATER: 'That’s how my mother lost the other bakery.',
    PANCAKE: 'Did somebody sit on it?',
    'ROCK CAKE': 'My recipe! All the currants roll downhill.'
  },
  keeper: {
    BEDPAN: 'Our most popular room service.',
    'WATER BED': 'I’m still paying off the last shipwreck upstairs.',
    BEDROCK: 'Deluxe. Comes with a blanket and a little chisel.',
    BED: 'That’s the first time I’ve seen a guest bring their own bed.',
    'BAR FLY': 'Evening, Len. The usual?',
    FIREWATER: 'I use that to strip paint off the tables.',
    TEACUP: 'The saucer left us for a better class of cup.'
  },
  miller: {
    FLOUR: 'I wear more of that than I sell.',
    WHEELBARROW: 'She pulls a little to the left. Come to think of it, so do I.',
    FLY: 'I remember when he was a maggot. They grow up so fast.',
    'FIRE-WHEEL': 'Pretty. My wife grows those in my old boots.'
  },
  gardener: {
    COMB: 'Have you ever tried to comb a bee?',
    HONEY: 'We split the profits. They get the summer. I get a jar.',
    BUTTERFLY: 'Every spring he comes back and pretends we’ve never met.',
    'BUTTERFLY FLOWER': 'Which end do I water?',
    FIRE: 'Those trees took twenty years to grow. Back up.'
  },
  skipper: {
    ROW: 'Those three can swim.',
    BED: 'We call that a berth and charge double.',
    'WATER BED': 'Had one of those once. Lost the ship.',
    FIREWATER: 'I know that smell. The innkeeper’s paint remover.',
    'BAR FLY': 'Len’s barred. He knows why.'
  },
  mate: {
    COMB: 'Last time I combed my fur, I found a teaspoon.',
    HONEY: 'I could smell that in my dream.',
    BED: 'Five minutes. You can time me by the tide.',
    'HONEY CAKE': 'I’ll just have the bit between the top and the bottom.'
  },
  groom: {
    COMB: 'I’ve been using a fork. It shows, doesn’t it?',
    'ROCK CAKE': 'Did the rest get eaten on the way?',
    FIREWATER: 'No thanks. I’ve only got two words to say and I’ve been practising all week.'
  },
  pip: {
    FLOWER: 'Behind your ear. Just like old times.',
    BUTTERCUP: 'You always did know my favourite.',
    'CAKE BAR': 'I’ve seen bigger crumbs.',
    'HONEYCOMB CAKE': 'There seems to be rather a lot of air per guest.',
    'CAKE PAN': 'You’ve brought the packaging.',
    CUPCAKE: 'That’s my slice. Where’s everybody else’s?',
    PANCAKE: 'Who sat on my wedding cake?',
    'HONEY CAKE': 'That’ll feed the bees. What about the guests?',
    'ROCK CAKE': 'I count six currants and forty guests.',
    TEACAKE: 'That’s breakfast. Where’s the wedding cake?',
    BEDPAN: 'We got six of those. All from the same aunt.',
    WHEELBARROW: 'Is that our wedding carriage?'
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
 return dialogue('baker',...lines)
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
 return {here,hauling,aboard,atWedding:s.room===order.room,served:!!s.ending}
}

function lines(s, id,scene) {
  switch (id) {
    case 'baker':
      if (scene.served) return ['How did Pip like the cake?']
      if (scene.hauling) return ['Very grand. My first wedding cake went by mule.', 'The mule ate the roses.']
      if (scene.here) return ['You baked that yourself. I’m almost out of a job.']
      if (s.baked) return ['I’m still finding icing in my shoes.']
      if (s.baking) return ['Smells like a wedding.']
      return kitchenWelcome(s)
    case 'keeper': {
      if(s.awake)return ['The first mate’s up! I can finally hear the mice arguing over the bill.']
      if(s.journey||s.sniff)return ['There goes his nose. The rest of him usually takes a little longer.']
      const bed=s.sites[s.room].bed
      const f=s.bindings.get(square(s.room,bed))?.f
      if(f?.sniff&&nearby(s,s.room,bed,f.sniff,f.radius)!=null)
        return ['One sniff and straight back to sleep. Even in his dreams he’s a picky eater.']
      return ['The ferry’s first mate asked me to wake him. I’ve been shouting since dawn.',
        'He can tell what’s for breakfast in his sleep. His nose gives him away.']
    }
    case 'miller':
      if (scene.served) return ['Did anyone save me a slice?']
      if (s.milled) return ['Give Pip my best.']
      if (s.mill.latched) return ['Ah, there’s that lovely racket!']
      if (s.drive&&!engages(s.drive)) return [s.mill.attempted
        ? 'Lovely spin. The belt’s still slack, so the millstones aren’t turning.'
        : 'That wheel won’t pull my belt tight.']
      return ['Pip’s flour? I’m behind on that order.']
    case 'gardener': {
      if(scene.served)return ['The bees want to know what happened to their share of the cake.']
      const hive=s.sites[s.room].hive
      const busy=hive!=null&&beeTarget(s,hive)!=null
      if(hive!=null&&!s.world.at(square(s.room,hive)))
        return [busy?'They haven’t noticed the missing honeycomb yet.':'They’re counting the empty cells. This could take a while.']
      if(busy)return ['There goes the entire guard. Not one of them stayed behind.']
      return ['At my wedding, every bee in that hive came to sit on my flowers.',
        'I should have shaken them off before I threw the flowers.']
    }
    case 'skipper':
      if (!s.crewReady) return ['We can’t leave. My first mate hasn’t shown up.']
      if (scene.served) return ['I charge by the passenger. Crumbs travel free.']
      if (scene.atWedding) return scene.here
        ? ['The cake made it to the island in better shape than I did.']
        : ['Here we are. I’ll be here if you need a ride back.']
      if (scene.aboard) return ['That cake takes up four seats.', 'Nobody sneeze till we make land.']
      if (scene.here) return ['Is that cake waiting for another ferry?']
      return ['My crew’s aboard. Beautiful day for a wedding.', 'I married at sea. We still wave at the spot.']
    case 'mate':
      if (scene.served) return ['I was saving that slice for later. Then it was later.']
      return ['I was awake. I heard myself snoring.', 'I love weddings. They always save me a slice.']
    case 'groom':
      if (scene.served) return ['We’re married! Even the gulls clapped.']
      return ['I practised my vows on a gull. It accepted.', 'If you see it coming, cough.']
    case 'pip':
      if (scene.served) return ['I saved you a seat next to me. And a very big slice.', 'He’s lovely, isn’t he? Terribly nervous around gulls.']
      if (scene.here) return ['There’s my cake! It’s beautiful.']
      return ['There you are! Where’s the wedding cake?', 'Forty guests. Forty forks. No wedding cake.']
    default: return ['Lovely day for it.']
  }
}
// Outcome captions are never voiced. Reactions alone say nothing about ownership.
export function failedOffer(id,word,reason,line){
 const reply=line?dialogue(id,line):reaction(id,word)||dialogue(id,'That’s not quite what I had in mind.')
 const text=reason==='declined'?reply.speaker+' won’t accept '+word+'.':word+' wasn’t delivered.'
 return {...reply,outcome:{kind:reason,word,text}}
}
export function reaction(id,word){
 const line=replies[id]?.[word]
 return line?dialogue(id,line):''
}
export function talk(s,id,word,previous) {
  const scene=weddingScene(s)
  if(scene.served&&id===wedding.recipient&&word&&s.world.catalog.has(word,'dessert')){
    return dialogue(id,'More cake? I knew I could count on you.')
  }
  const reply=reaction(id,word)
  if(reply)return reply
  const options=lines(s,id,scene)
  // A scripted exchange plays in full. Single remarks rotate between visits.
  if(!Array.isArray(options))return options
  // Only continue a conversation if the previous line still belongs to it.
  return dialogue(id,options[(options.indexOf(previous)+1)%options.length])
}

export function dialogue(id,...lines){
 return {id,speaker:titles[id],lines}
}
const promise=[
 'Your sister Pip is getting married on the island today.',
 'You promised to bake her wedding cake yourself.'
]
export const premise=promise.join(' ')
export const opening=dialogue('miller',...promise,
 'The baker’s still waiting for her flour. My mill’s broken.')

export function weddingLines(s){
 const lines=['Pip stands on a chair to cut the cake.',
  'Pip saves you the first bite. “You kept your promise.”']
 if(s.made.includes('BEDPAN'))lines.push('Pip opens another present. “Why does everyone think we need a bedpan?”')
 else if(s.made.includes('BAR FLY'))lines.push('At the bar, a fly raises his glass with four hands.')
 return lines
}

export function discoveryRecap({words,total,remaining}){
 return remaining
  ?{summary:`You’ve found ${words.length} of ${total} words.`,action:'Keep exploring to find them all'}
  :{summary:`You found all ${total} words!`,action:'Keep exploring'}
}
