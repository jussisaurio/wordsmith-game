import {conversation} from './town-conversations.js'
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
  photographer:'Photographer', gardener: 'Gardener', skipper: 'Skipper', pip: 'Pip', groom: 'Groom', mate: 'First mate'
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
export function resolveTalk(s,id,word){
 const {lines,speaker,silent,cursor}=conversation(s,id,word,replies)
 const result=dialogue(id,...lines)
 return {reply:silent?{...result,speaker,silent}:result,cursor}
}
export function talk(s,id,word){
 return resolveTalk(s,id,word).reply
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

export function discoveryRecap({words,total,remaining}){
 return remaining
  ?{summary:`You’ve found ${words.length} of ${total} words.`,action:'Keep exploring to find them all'}
  :{summary:`You found all ${total} words!`,action:'Keep exploring'}
}
