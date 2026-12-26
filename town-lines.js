import {engages} from './mill-power.js'
import {kitchen,mill,wedding} from './town-rules.js'
import {square} from './town-world.js'
import {deckStations,material,carriedIngredient,supplied,ready} from './town-process.js'
// The same lines can play in response to a new word or to its physical form.
const asides = {
  'BUTTER CRACKER': 'I dropped it. Butter side down. Both times.',
  'WATER CRACKER': 'They’ve baked all the excitement out of it.',
  'HONEY CRACKER': 'The crumbs have agreed to stay together.',
  'TEA CRACKER': 'It’s been waiting for four o’clock since breakfast.',
  'HONEY BUTTER': 'Somewhere a bee and a cow are splitting the royalties.',
  'HONEY BUTTER CRACKER': 'That took considerably longer to make than to eat.',
  'BUTTER TEA': 'My moustache is waterproof.',
  'HONEY TEA': 'I can stand the spoon up in it.',
  'FLOWER TEA': 'Grandma used to drink this straight from the vase.',
  'ROCK TEA': 'It’s been steep all its life.',
  'HONEY WATER': 'The bees call it squash.',
  'HONEYCOMB CAKE': 'The holes are very evenly baked.',
  'CAKE BAR': 'I’ll have the usual. With icing.',
  'FIRECRACKER FLOWER': 'The florist insists it went off by itself.',
  'TEA FLOWER': 'A cup of tea, several months early.',
  'FLOWER WATER': 'Smells exactly like Aunt Rose. Her name’s Margaret.',
  'ROCK FLOUR': 'Stone ground. They stopped there.',
  'WOOD FLOUR': 'The baker and the carpenter are no longer speaking.',
  'WOODCRACKER': 'He’s doing a lovely job on the furniture.',
  'FLYROCK': 'It seems to have missed the ground.',
  'TEA BOWL': 'A cup with very low ambitions.',
  'WATER BOWL': 'I put it down and immediately felt responsible for a dog.',
  'CAKE PAN': 'A pancake turned inside out.',
  'FIRE BOWL': 'The soup’s gone a bit far.',
  'FIRE PAN': 'I’m going to need a longer handle.',
  'WOOD FIRE': 'The logs are getting on like a house on fire.',
  'TEA BAR': 'Last orders at half past four.',
  'WATER BAR': 'I asked for a glass. They sent a civil engineer.',
  FLOWERBED: 'Best to let sleeping daisies lie.',
  FIRECRACKER: 'Pip ordered a quiet wedding. Mum ordered these.',
  CRACKER: 'One bite. Three hundred crumbs.',
  FIREWOOD: 'Years of careful growing. An evening of questionable decisions.',
  TEACUP: 'One finger through the handle, one pinkie pointing at the poor.',
  WATER: 'Tastes faintly of wishing money.',
  HONEYCOMB: 'Six sides to every little argument.',
  ROCK: 'I used to take this for granite.',
  WHEELBARROW: 'A cart for people who have already spent the horse money.',
  BUTTER: 'An entire meadow, reduced to a pat.',
  BOWL: 'Nobody volunteers to lick it until the very end.',
  PAN: 'The underside still bears the imprint of Dad’s first pancake.',
  FLY: 'He’s washed his hands about forty times. I still have doubts.',
  FLOUR: 'One small sneeze and everyone in town gets a dusting.',
  CAKE: 'Pip always asks for a corner piece. It’s a round cake.',
  FIRE: 'I can feel my eyebrows reconsidering their position.',
  WOOD: 'A very short tree.',
  TEA: 'The leaves predict a damp future for my pocket.',
  CUP: 'A little ear and absolutely no discretion.',
  FLOWER: 'Pip used to tuck these behind my ears. Sometimes with the bee still in.',
  BED: 'Just looking at it, I’ve lost half an hour.',
  HONEY: 'My fingers have formed a lasting friendship.',
  COMB: 'One tooth missing. That makes two of us.',
  WHEEL: 'I’d reinvent it, but I’m busy today.',
  BARROW: 'He’s been pushing that thing all day.',
  BAR: 'Solid iron. My tailor will be thrilled.',
  ROW: 'I’ve been meaning to get these in a row.',
  'WATER BED': 'I roll over. A small wave breaks on the far pillow.',
  WATERWHEEL: 'A river can do a surprising amount of work for someone lying down.',
  'ROCK CAKE': 'A mountain range of currants.',
  BUTTERFLY: 'I’d love to know what it thinks happened to the bread.',
  BUTTERCUP: 'I hold it under my chin. Apparently I like butter.',
  BUTTERFLOWER: 'A helpful bee has already brought toast.',
  PANCAKE: 'Breakfast, ironed flat.',
  FLYWHEEL: 'I’m getting dizzy on its behalf.',
  FIREWATER: 'I’ve just remembered a language I never learned.',
  FIREFLY: 'Someone’s up late reading a very small book.',
  'FIRE-WHEEL': 'A flower the colour of a blacksmith’s apron just before he notices.',
  TEACAKE: 'Four o’clock, wherever you bite it.',
  CUPCAKE: 'I’ve catered for one. How close are the happy couple?',
  CUPFLOWER: 'There’s a beetle in there having a very elegant bath.',
  BEDROCK: 'The firmest mattress in town.',
  BEDPAN: 'At last, something that wasn’t on the wedding list.',
  'HONEY CAKE': 'The bees have done the lettering. All it says is B.',
  HONEYFLOWER: 'A bee has just flown backwards for a second look.',
  'BAR FLY': 'He says he can quit any time. Then he orders another drop.',
  BARBED: 'Even the fence has its hackles up.',
  'WATER BUTTERCUP': 'A tiny frog is using it as a parasol.',
  'BUTTERFLY FLOWER': 'I’ve been waiting for it to take off. So has that butterfly.'
}
export function joke(word) {
  return asides[word] ?? ''
}

const titles = {
  baker: 'Baker', keeper: 'Innkeeper', mayor: 'Mayor', miller: 'Miller',
  gardener: 'Gardener', skipper: 'Skipper', pip: 'Pip', groom: 'Groom', mate: 'First mate'
}

// A speaker gets first refusal on a prop. Other props fall through to conversation.
export const isSpeaker=id=>Object.hasOwn(titles,id)
const replies = {
  baker: {
    FLY: 'He’s on the payroll. We pay him in crumbs.',
    BUTTERFLY: 'That’s the first time I’ve seen him dressed for work.',
    FLOWER: 'I once took an order by ear. Terrible sponge. Beautiful colours.',
    PAN: 'That belonged to my mother. She played it at my wedding.',
    BEDPAN: 'Out.',
    FIREWATER: 'That’s how my mother lost the other bakery.',
    PANCAKE: 'Did somebody sit on it?',
    'ROCK CAKE': 'My recipe! All the currants roll downhill.'
  },
  keeper: {
    BEDPAN: 'Our most popular room service.',
    'WATER BED': 'I’m still paying off the last shipwreck upstairs.',
    BEDROCK: 'Deluxe. Comes with a blanket and a little chisel.',
    BED: 'There’s a charge for taking that past the stairs.',
    'BAR FLY': 'Evening, Len. The usual?',
    FIREWATER: 'That’s my best table varnish.',
    TEACUP: 'The saucer left us for a better class of cup.'
  },
  mayor: {
    WATER: 'That belongs to the public. Are you the public?',
    ROCK: 'A fine statue of a smaller mountain.',
    ROW: 'Finally, an orderly queue.',
    'BAR FLY': 'Father?'
  },
  miller: {
    FLOUR: 'That’s this morning’s. I recognise the sneeze.',
    WHEELBARROW: 'She pulls a little to the left. Come to think of it, so do I.',
    FLY: 'I remember when he was a maggot. They grow up so fast.',
    'FIRE-WHEEL': 'Pretty. My wife grows those in my old boots.'
  },
  gardener: {
    COMB: 'The bees like a neat parting.',
    HONEY: 'We split the profits. They get the summer. I get a jar.',
    BUTTERFLY: 'Every spring he comes back and pretends we’ve never met.',
    'BUTTERFLY FLOWER': 'One of them’s going to have to introduce itself.',
    FIRE: 'Kindly stand downwind of somebody else’s livelihood.'
  },
  skipper: {
    ROW: 'Those three can swim.',
    BED: 'We call that a berth and charge double.',
    'WATER BED': 'Had one of those once. Lost the ship.',
    FIREWATER: 'I know that smell. The innkeeper’s table varnish.',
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
    FIREWATER: 'I’ve already said yes twice. I’d like to remember the third one.'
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
      if (scene.here) return ['You baked that yourself. I’m almost out of a job.', 'Nobody ever asks to lick the mixing bowl at a funeral.']
      if (s.baked) return ['I’m still finding icing in my shoes.']
      if (s.baking) return ['Smells like a wedding.']
      return kitchenWelcome(s)
    case 'keeper':
      return s.awake ? ['Quiet, isn’t it? I can hear the mice arguing over the bill.']
        : ['That rumbling? Room one. He’s paid through winter.', 'You can hear him in the next parish.']
    case 'mayor':
      return s.objects.square[82] ? ['I cut the ribbon on this fountain myself.', 'It took three councillors to hold the water still.']
        : ['An excellent turnout for the opening of our new public bowl.']
    case 'miller':
      if (scene.served) return ['Did anyone save me a slice?']
      if (s.milled) return ['Give Pip my best.']
      if (s.mill.latched) return ['Ah, there’s that lovely racket!']
      if (s.drive&&!engages(s.drive)) return [s.mill.attempted
        ? 'Lovely spin. The belt’s still slack, so the millstones aren’t turning.'
        : 'That wheel won’t pull my belt tight.']
      return ['Pip’s flour? I’m behind on that order.']
    case 'gardener':
      if (scene.served) return ['The bees want to know what happened to their share of the cake.']
      return ['You’re Pip’s family! She invited the whole orchard.', 'The queen insists on bringing thirty thousand guests.', 'They’ll all sit on one side.']
    case 'skipper':
      if (!s.crewReady) return ['We can’t leave. My first mate hasn’t shown up.']
      if (scene.served) return ['I charge by the passenger. Crumbs travel free.']
      if (scene.atWedding) return scene.here
        ? ['The cake made it to the island in better shape than I did.']
        : ['Here we are. I’ll be here if you need a ride back.']
      if (scene.aboard) return ['I’ve put the cake down as a family of four.', 'Nobody sneeze till we make land.']
      if (scene.here) return ['Is that cake waiting for another ferry?']
      return ['My crew’s aboard. Beautiful day for a wedding.', 'I married at sea. We still wave at the spot.']
    case 'mate':
      if (scene.served) return ['I was saving that slice for later. Then it was later.']
      return ['I was awake. I was just listening to the inside of my head.', 'I love weddings. They always save me a slice.']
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
 if(s.made.includes('BEDPAN'))lines.push('Somewhere in the valley, a bedpan is missing from the gift registry.')
 else if(s.made.includes('BAR FLY'))lines.push('A very small gentleman at the bar raises his glass.')
 return lines
}

export function discoveryRecap({words,total,remaining}){
 return remaining
  ?{summary:`You’ve found ${words.length} of ${total} words.`,action:'Keep exploring to find them all'}
  :{summary:`You found all ${total} words!`,action:'Keep exploring'}
}
