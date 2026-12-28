export const pairs=[
 ['SKULL','CRANIUM'],
 ['MERCURY','QUICKSILVER'],
 ['AQUARIUM','FISH TANK'],
 ['SPRINGBOARD','DIVING BOARD'],
 ['TROPHY','CUP'],
 ['BOARD','PLANK'],
 ['STARFISH','SEA STAR'],
 ['SUITCASE','TRAVELLING BAG'],
 ['MINIATURE','MODEL'],
 ['QUICK','FAST'],
 ['GIANT','HUGE'],
 ['HIGH','STONED']
]
const dictionary=new Map(pairs.flatMap(([a,b])=>[[a,b],[b,a]]))
export const synonym=word=>dictionary.get(word)

// Conserve word resources across renaming, including seams that move.
export const equivalent={CRANIUM:'SKULL',MERCURY:'QUICKSILVER',AQUARIUM:'FISH TANK',SPRING:'DIVING',PLANK:'BOARD',
 CUP:'TROPHY',SEA:'FISH',TRAVELLING:'SUIT',BAG:'CASE',MODEL:'MINIATURE',FAST:'QUICK',HUGE:'GIANT',STONED:'HIGH'}
