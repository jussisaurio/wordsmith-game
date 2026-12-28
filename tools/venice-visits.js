function walk(){
 const actions=[]
 const tap=(...sites)=>actions.push(...sites.map(id=>['tap',id]))
 const use=(word,site)=>actions.push(['use',word,site])
 const split=word=>actions.push(['split',word])
 const join=(a,b)=>actions.push(['join',a,b])

 return {actions,tap,use,split,join}
}

// Alternate walks for dialogue review. The anonymous cases in venice-play
// exercise engineering alternatives. These deliberately stop to meet people.
export function visits(){
 const {actions,tap,use,split,join}=walk()
 // Ask around before following the bear, then try the warning straight away.
 tap('groom','pilot','pilot','captain','captain','lina','lina')
 tap('N','porter','bruna','bruna','S','S')
 tap('mate','mate','master','master','master','gilder','gilder','vera','vera')
 tap('N','groom','groom','pilot','pilot')
 tap('E','postmistress','postmistress','S','pia','pia','beppe','beppe','pie','bottle','amalgam')
 split('MERCURY THERMOMETER')
 tap('N','W')
 use('PIE DISH','lina')
 tap('steamer','glue','wool','shaft','S')
 split('SUPERGLUE');split('STEEL WOOL')
 use('STEEL','lina')

 // Watch the first heat, then try a closer rematch.
 tap('W','alba','alba','ida','ida','flag','board','N','W','saurus','saurus')
 use('MERCURY','saurus')
 tap('saurus')
 use('SPRINGBOARD','saurus')
 split('QUICKSILVER');split('DIVING BOARD')
 tap('E','S')
 use('QUICK','alba')
 tap('flag')
 use('SUPER','alba')
 tap('flag','alba','ida','flag')
 split('GIANT PLASTIC TROPHY')
 join('GIANT','BOTTLE')

 // Visit the lighthouse before boarding the steamer.
 tap('E','E')
 use('GIANT BOTTLE','gauge')
 tap('keeper','cutter')
 use('DRAWING','keeper')
 tap('cutter','keeper','S','W','lina')
 use('GIANT BOTTLE','lina')
 tap('E')
 use('GIANT BOTTLE','gauge')
 tap('linaLight')
 use('PIE DISH','keeper')
 tap('meal')
 split('MEATBALLS')
 use('BALLS','keeper')
 use('GIANT BOTTLE','linaLight')
 tap('S','beppe','pia','N','W','lina','steamer')
 use('RING','shaft')
 tap('S','lina')
 join('STEEL','BALLS')
 use('STEEL BALLS','lina')
 tap('lina','E')
 use('GIANT BOTTLE','gauge')
 tap('keeper','keeper','S','W')

 // Meet the people in the hall before and after the lifeboat ride.
 tap('N','bridge')
 use('LOW','deckhouse')
 tap('bruna','porter','S','captain','N')
 use('DIVING','bell')
 tap('bruna','bruna','secured','attendant','veraHall','walrus','walrus','walrus')
 join('GOLD','DISH');tap('pelican','pelican','pelican','dot','dot','launch','dot','pelican','veraHall')
 tap('rope','bruna','S','captain','pilot','pilot','S','master','N')
 tap('mateHome','mateHome','groom','captain')
 use('GIANT BOTTLE','dock')
 tap('captain','steamer')
 use('MINIATURE','steamer')
 tap('dock','skipper')
 return actions
}

// Reach the Hall without visiting the palace. Try the mail service both
// before and after the twins meet. A returned dish and the cook's lunch
// require different working inventories on the way back.
export function parcel(delivery){
 const {actions,tap,use,split,join}=walk()
 tap('E','S','amalgam','bottle','pie','N','W','steamer','glue','wool','S')
 split('SUPERGLUE');split('MERCURY THERMOMETER');split('STEEL WOOL')
 tap('W','board','N','W')
 use('THERMOMETER','saurus')
 use('MERCURY','saurus');use('SPRINGBOARD','saurus')
 split('QUICKSILVER');split('DIVING BOARD')
 tap('E','S')
 use('QUICK','alba');use('SUPER','alba')
 tap('flag')
 actions.push(['hold','alba'])
 tap('flag','alba','ida')
 split('GIANT PLASTIC TROPHY')
 tap('E','N','bridge')
 use('LOW','deckhouse');use('DIVING','bell')
 tap('secured','attendant','attendant','pelican','launch','S','S','S','gilder','N')
 join('GIANT','BOTTLE')
 tap('E')
 use('GIANT BOTTLE','gauge')
 join('GOLD','PIE DISH');use('GOLD PIE DISH','keeper');split('GOLD PIE DISH')
 if(delivery==='hand')use('PIE DISH','keeper')
 tap('S','W','lina')
 use('MINIATURE','steamer')
 tap('lina')
 actions.push(['hold','steamer'])
 if(delivery==='post'){
  split('GIANT BOTTLE')
  join('MINIATURE','PIE DISH');join('BOTTLE','MINIATURE PIE DISH')
  tap('E','S','beppe','pia','N');use('BOTTLE','gauge')
  split('MINIATURE DISH');join('GIANT','BOTTLE');tap('W')
 }
 use('GIANT BOTTLE','lina')
 tap('E');use('GIANT BOTTLE','gauge')
 tap('linaLight')
 use('WOOL','linaLight')
 tap('S')
 if(delivery==='share'){
  split('GIANT BOTTLE')
  join('MINIATURE','PIE DISH');join('BOTTLE','MINIATURE PIE DISH')
  use('BOTTLE','gauge')
  split('MINIATURE DISH');join('GIANT','BOTTLE')
 }
 tap('W')
 use('GIANT BOTTLE','dock')
 tap('captain')
 use('MINIATURE','steamer')
 tap('dock')
 if(delivery!=='post')tap('meal')
 split('MEATBALLS');join('STEEL','BALLS')
 tap('landing','shaft','S');use('DRAWING','keeper')
 tap('landing');use('RING','shaft')
 tap('S','skipper');use('STEEL BALLS','linaLight')
 tap('landing','shaft','S','keeper','skipper')
 return actions
}
