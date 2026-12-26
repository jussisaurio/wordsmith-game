import {engages} from './mill-power.js'
import {kitchen,mill} from './town-rules.js'
import {carriedIngredient,supplied,ready} from './town-process.js'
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
  CAKE: 'I can hear Pip arguing for the corner piece already.',
  FIRE: 'I can feel my eyebrows reconsidering their position.',
  WOOD: 'A very short tree.',
  TEA: 'The leaves predict a damp future for my pocket.',
  CUP: 'A little ear and absolutely no discretion.',
  FLOWER: 'Pip used to tuck these behind my ears. Sometimes with the bee still in.',
  BED: 'Just looking at it, I’ve lost half an hour.',
  HONEY: 'My fingers have formed a lasting friendship.',
  COMB: 'One tooth missing. That makes two of us.',
  WHEEL: 'I give it a little push. It takes that as permission to leave.',
  BARROW: 'He’s been pushing that thing all day.',
  BAR: 'Solid iron. My tailor will be thrilled.',
  ROW: 'I’ve been meaning to get these in a row.',
  'WATER BED': 'I roll over. A small wave breaks on the far pillow.',
  WATERWHEEL: 'A river can do a surprising amount of work for someone lying down.',
  'ROCK CAKE': 'A mountain range of currants.',
  BUTTERFLY: 'I’d love to know what it thinks happened to the bread.',
  BUTTERCUP: 'I hold it under my chin. Apparently I like butter.',
  BUTTERFLOWER: 'A helpful bee has already brought toast.',
  PANCAKE: 'A wedding cake viewed from directly above.',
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
    BEDPAN: 'Room three. Knock, then run.',
    'WATER BED': 'I’m still paying off the last shipwreck upstairs.',
    BEDROCK: 'Deluxe. Comes with a blanket and a little chisel.',
    BED: 'There’s a charge for taking that past the stairs.',
    'BAR FLY': 'Evening, Len. The usual?',
    FIREWATER: 'That’s my best table varnish.',
    TEACUP: 'If you find its saucer, tell it I’m sorry.'
  },
  mayor: {
    WATER: 'That belongs to the public. Are you the public?',
    ROCK: 'We’ll unveil it on Thursday. Say a few words.',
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
    FIREWATER: 'Tell the innkeeper I’ll have my varnish back.',
    'BAR FLY': 'Len’s barred. He knows why.'
  },
  mate: {
    COMB: 'Start at my ears. We’ll break for lunch around the shoulders.',
    HONEY: 'I could smell that in my dream.',
    BED: 'Five minutes. You can time me by the tide.',
    'HONEY CAKE': 'I’ll just have the bit between the top and the bottom.'
  },
  groom: {
    COMB: 'Oh, thank goodness. I’ve been parting it with a fork.',
    'ROCK CAKE': 'Did the rest get eaten on the way?',
    FIREWATER: 'I’ve already said yes twice. I’d like to remember the third one.'
  },
  pip: {
    FLOWER: 'Behind your ear. Just like old times.',
    BUTTERCUP: 'You always did know my favourite.',
    'CAKE BAR': 'Lovely. Now cut it into forty.',
    'HONEYCOMB CAKE': 'There seems to be rather a lot of air per guest.',
    'CAKE PAN': 'You’ve brought the packaging.',
    CUPCAKE: 'That’s my slice. Where’s everybody else’s?',
    PANCAKE: 'I asked for a tall cake. Who sat on it?',
    'HONEY CAKE': 'That’ll feed the bees. What about the guests?',
    'ROCK CAKE': 'I count six currants and forty guests.',
    TEACAKE: 'Save that for breakfast tomorrow.',
    BEDPAN: 'You remembered! We can return the other six.',
    WHEELBARROW: 'You got us a carriage!'
  }
}

function orderLines(s){
 if(carriedIngredient(s,kitchen.input))return ['I’d know that batter anywhere. That’s my lump.']
 const flour=ready(s)||carriedIngredient(s,mill.product)
 const butter=supplied(s)||carriedIngredient(s,kitchen.supply)
 if(!flour&&!butter)return ['Pip’s cake? I’m out of flour and butter.']
 if(!flour)return ['Still waiting on the flour.']
 if(!butter)return ['I’m out of butter.']
 return ['Pip wanted seven layers. We agreed on three.']
}

function lines(s, id) {
  switch (id) {
    case 'baker':
      if (s.cargo) return ['Very grand. My first wedding cake went by mule.', 'The mule ate the roses.']
      if (s.baked) return ['Three layers, just as Pip asked.', 'Nobody ever asks to lick the mixing bowl at a funeral.']
      if (s.baking) return ['Smells like a wedding.']
      return orderLines(s)
    case 'keeper':
      return s.awake ? ['Quiet, isn’t it? I can hear the mice arguing over the bill.']
        : ['That rumbling? Room one. He’s paid through winter.', 'You can hear him in the next parish.']
    case 'mayor':
      return s.objects.square[82] ? ['I cut the ribbon on this fountain myself.', 'It took three councillors to hold the water still.']
        : ['An excellent turnout for the opening of our new public bowl.']
    case 'miller':
      if (s.milled) return ['Give Pip my best.']
      if (s.mill.latched) return ['Ah, there’s that lovely racket!']
      if (s.drive&&!engages(s.drive)) return [s.mill.attempted
        ? 'Lovely spin. The belt’s still slack, so the millstones aren’t turning.'
        : 'That wheel won’t pull my belt tight.']
      return ['Pip’s flour? I’m behind on that order.']
    case 'gardener':
      return ['You’re Pip’s family! She invited the whole orchard.', 'The queen insists on bringing thirty thousand guests.', 'They’ll all sit on one side.']
    case 'skipper':
      if (!s.crewReady) return ['We can’t leave. My first mate hasn’t shown up.']
      return s.cargo ? ['All aboard. I’ve put the cake down as a family of four.', 'Nobody sneeze till we make land.']
        : ['My crew’s aboard. Beautiful day for a wedding.', 'I married at sea. We still wave at the spot.']
    case 'mate':
      return ['I was awake. I was just listening to the inside of my head.', 'I love weddings. They always save me the top layer.']
    case 'groom':
      return ['I practised my vows on a gull. It accepted.', 'If you see it coming, cough.']
    case 'pip':
      return ['There you are! I saved you the seat next to me.', 'He’s lovely, isn’t he? Terribly nervous around gulls.']
    default: return ['Lovely day for it.']
  }
}
export function reaction(id,word){
 const line=replies[id]?.[word]
 return line?dialogue(id,line):''
}
export function talk(s,id,word) {
  const options=lines(s,id)
  return reaction(id,word)||dialogue(id,options[(s.turn??0)%options.length])
}

export function dialogue(id,...lines){
 return {id,speaker:titles[id],lines}
}
const promise=[
 'Your sister Pip is getting married on the island today.',
 'You promised to bring a big wedding cake with three layers.'
]
export const premise=promise.join(' ')
export const opening=dialogue('miller',...promise,
 'I’d have sent the baker her flour by now, but my mill’s broken.')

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
