import {pantsAsides} from './junction-pants.js'
import {conversation} from './town-conversations.js'
// The same lines can play in response to a new word or to its physical form.
const asides = {
  CLOCK: 'I held it to my ear. For a moment I could hear time passing.',
  CLOAK: 'I did a little turn. It billowed beautifully.',
  EGGPLANTS: 'Aubergines, if you’re travelling first class.',
  'EGG YOLK': 'Sunny side out.',
  YOLK: 'I’m trying to keep it in one piece.',
  'ONION JUICE': 'Freshly squeezed. I cried the whole time.',
  GOOSE: 'I’m keeping it for the eggs. It’s keeping me for the bread.',
  'GOOSE EGG': 'Worth absolutely nothing.',
  JUICE: 'I’m afraid to ask what kind.',
  'JUICE GLASS': 'It came with a tiny umbrella. I ate that first.',
  EGG: 'I owe a chicken an apology.',
  OMELETTE: 'Breakfast. At last.',
  PLANTS: 'I hope these don’t mind travelling.',
  PANTS: 'The pockets go all the way down to the knees.',
  NOTE: '“Nell opened the Hotel Venice first. Signed, Ned.”',
  'SPRING ONION': 'I can smell it through my pocket.',
  SPRING: 'I dropped it once. I had to wait for it to come back down.',
  ONION: 'I miss Pip. And now I’ve got a very good excuse to cry.',
  'CLOCK SPRING': 'There’s a whole day wound up in there.',
  WINEGLASS: 'I’m holding it by the stem so people think I know about wine.',
  PLATE: 'It says “Property of the Dining Car”. I’ll eat quickly.',
  ...pantsAsides,
  'GLASS CLOCK': 'I can see exactly why it’s late.',
  'GLASS EGG': 'I wouldn’t recommend scrambling this.',
  'WINE NOTE': 'Hints of oak, blackberry and financial irresponsibility.',
  'ONION WINE': 'Everyone cries at the tasting.',
  'OLIVE OMELETTE': 'One olive. That’s an extra three shillings.',
  'OIL PRESS': 'Where were you when I needed oil?',
  SWINE: 'I preferred him by the glass.',
  EYE: 'I winked. It winked back.',
  'GLASS EYE': 'I put it in my pocket. It’s looking at my change.',
  EYEGLASS: 'Suddenly I have very strong opinions about the opera.',
  'GLASS ONION': 'It came wrapped in a cease-and-desist letter.',
  'GLASS PLATE': 'I can see exactly where I put my thumb.',
  SLIDE: 'Pip used to take pictures over mine. I lost a whole summer to her cat.',
  ROSE: 'I brushed against one petal. Now my thumb’s bright red.',
  DYE: 'I’ll have red fingers in every photograph from now on.',
  'ROSE WINE': 'I’m saving this for Pip. Well, most of it.',
  'ROSE OIL': 'I smell like a whole flower shop.',
  GLASS: 'I’ve cleaned both sides. The smudge is on my nose.',
  WINE: 'A very good year. Apparently they’re still having it.',
  'PLATE GLASS': 'I walked into a very fine example of this once.',
  'TROUSER PRESS': 'Flattens trousers. Also flattens anything left in the pockets.',
  TROUSER: 'One trouser. Both legs. English is a wonderful language.',
  PRESS: 'I’m counting my fingers before and after.',
  OLIVE: 'All dressed up for a drink I can’t afford.',
  'OLIVE OIL': 'I’ve got more on my shirt than in the bottle.',
  OIL: 'I’ve wiped my hands on my trousers. Now I need to wipe my trousers.',
  WINEPRESS: 'So much for crushing grapes with my bare feet.',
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
const sceneryAsides={
  shutter:'It’s old. Belongs in a museum, quite frankly.',
  back:'The little brass catches have worn smooth.',
  crank:'Someone’s polished the handle with the palm of their hand.',
  gull:'He’s sizing up my lunch.',
  regulator:'I’ve never seen so many people check the same clock.',
  projector:'I can make a very convincing rabbit in that beam.',
  cab:'I’ve always wanted to lean out of one of those and shout at a cow.',
  gramophone:'The man at the bar hums between records.',
  points:'This lever weighs more than I do.',
  crate:'This way up. On two different sides.',
  coatHook:'For a moment I thought someone was standing there.',
  valet:'A perfectly rectangular patch of clean wood.',
  bedside:'I checked the drawer. Somebody else has already had the mint.',
  cocktail:'There’s a little ring for every drink ever served here.',
  barTop:'My sleeve’s stuck.',
  board:'The knife marks go right through to the table.',
  setting:'I can see all the way into the kitchen. Dangerous when you’re hungry.',
  supper:'I wonder what the soup of the day was.',
  model:'I bet the little train’s late too.',
  cutaway:'I hope he took the picture before he sawed it in half.',
  posters:'The train gets top billing. The passengers are all extras.',
  portrait:'A whole class sitting still. How did the teacher manage it?',
  nellPhoto:'That’s a lot of steps for a bride in heels.',
  nedPhoto:'A wedding photograph in a hotel bedroom.',
}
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
  bartender:'Bartender',grower:'Iris · Gardener',pumpkin:'Prize pumpkin',tomato:'Tomato',officiant:'Officiant',chef:'Chef',tess:'Tess · Switch operator',mike:'Mike',porter:'Conductor',kit:'Kit',
  gull:'Gull',projectionist:'Projectionist',graves:'Mr Graves',nellPhoto:'Wedding photograph',nedPhoto:'Wedding photograph',nell:'Nell',ned:'Ned',portrait:'Class portrait',
  baker: 'Baker', keeper: 'Innkeeper', miller: 'Miller',
  photographer:'Photographer', gardener: 'Gardener', skipper: 'Skipper', pip: 'Pip', groom: 'Groom', mate: 'First mate'
}

// A speaker gets first refusal on a prop. Other props fall through to conversation.
export const isSpeaker=id=>Object.hasOwn(titles,id)
export const replies = {
  baker: {
    FLY: 'He’s on the payroll. We pay him in crumbs.',
    BUTTERFLY: 'Please keep it out of the kitchen.',
    FLOWER: 'Lovely. Keep it out of the batter.',
    BEDPAN: 'Out.',
    FIREWATER: 'That’s how my mother lost the other bakery.',
    PANCAKE: 'Did somebody sit on it?',
    'ROCK CAKE': 'My recipe! All the currants roll downhill.'
  },
  keeper: {
    BEDPAN: 'Our most popular room service.',
    'WATER BED': 'The last water bed leaked. We had to swim downstairs.',
    BEDROCK: 'Deluxe. Comes with a blanket and a little chisel.',
    BED: 'That’s the first time I’ve seen a guest bring their own bed.',
    'BAR FLY': 'Evening, Len. The usual?',
    FIREWATER: 'I use that to strip paint off the tables.',
    TEACUP: 'That’s the last cup in the inn with a handle.'
  },
  miller: {
    FLOUR: 'I wear more of that than I sell.',
    WHEELBARROW: 'That wheelbarrow always turns left. Even when I don’t.',
    FLY: 'I remember when he was a maggot. They grow up so fast.',
    'FIRE-WHEEL': 'Pretty. My wife grows those in my old boots.'
  },
  gardener: {
    COMB: 'Have you ever tried to comb a bee?',
    HONEY: 'The bees do all the work. I put my name on the jar.',
    BUTTERFLY: 'Every spring he comes back and pretends we’ve never met.',
    'BUTTERFLY FLOWER': 'Which end do I water?',
    FIRE: 'Those trees took twenty years to grow. Back up.'
  },
  skipper: {
    ROW: 'Those ducks can swim. They still want a lift.',
    BED: 'We call that a berth and charge double.',
    'WATER BED': 'A water bed? I spend all day trying to keep water OUT of the boat.',
    FIREWATER: 'One tot of that and I proposed. We’re still married.',
    'BAR FLY': 'That fly’s barred. He never pays.'
  },
  mate: {
    COMB: 'Last time I combed my fur, I found a teaspoon.',
    HONEY: 'I could smell that in my dream.',
    BED: 'I could go for another nap.',
    'HONEY CAKE': 'I’ll have the slice with the most honey.'
  },
  groom: {
    COMB: 'I’ve been using a fork. It shows, doesn’t it?',
    'ROCK CAKE': 'Did the rest get eaten on the way?',
    FIREWATER: 'No thanks. I’ve only got two words to say and I’ve been practising all week.'
  },
  pip: {
    FLOWER: 'I used to tuck flowers behind your ear. You still check for bees, don’t you?',
    BUTTERCUP: 'You always did know my favourite.',
    'CAKE BAR': 'I’ve seen bigger crumbs.',
    'HONEYCOMB CAKE': 'It’s mostly holes. How am I meant to feed forty people?',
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
 const {lines,speaker,silent,cursor,voice}=conversation(s,id,word,replies)
 const result=dialogue(voice??id,...lines)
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
 'My mill’s broken. I owe the baker your flour. I’m sorry.')
