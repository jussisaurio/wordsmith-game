// Units are squares on the packing mat, before modifiers change the scale.
export const giant='GIANT'
export const sizes={GIANT:4,HUGE:4,MINIATURE:1/40,MODEL:1/40}
export const materials=['GOLD','SILVER','PLASTIC','STEEL']
export const substantive={MODEL:{bulk:1},GIANT:{bulk:sizes.GIANT,lift:true},GOLD:{bulk:1},SILVER:{bulk:1},PLASTIC:{bulk:1},STEEL:{bulk:1}}
export const heights={HIGH:1,LOW:-1,'SUPER HIGH':1.5,'SUPER LOW':-1.5}
export const gilding='GOLD'
export const prize='GIANT PLASTIC TROPHY'
export const pastry={pie:'PIE',whole:'PIE DISH',dish:'DISH'}
export const vessel={base:'BOTTLE',opening:1,length:7,width:3}
export const steamer={width:80,length:240,height:60}
export const postalGauge=3.5
export const swimmers={ALBA:'alba',IDA:'ida'}
export const fixtures=new Set([...Object.keys(swimmers),'BRIDGE','DECKHOUSE','BELL','DIVING BELL','STEAMER','LIFEBOAT'])
export const kings={PELICAN:{actor:'bill',flag:'awakeBill',scene:'wakeBill',gift:'MINIATURE LIFEBOAT'},WALRUS:{actor:'walrus',flag:'awakeWalrus',scene:'wakeWalrus'}}
export const launch={model:kings.PELICAN.gift,base:'LIFEBOAT',size:'MINIATURE'}
export const divingBell='DIVING BELL'
export const breathing='AIR TANK'
export const pace={QUICK:1.6,FAST:1.6,'SUPER QUICK':2,'SUPER FAST':2}
// One unit of animation represents 100 seconds on the race clock.
export const lapTimes={ALBA:.528,IDA:.32}
export const bearing={metal:'STEEL',rollers:'BALLS',parts:'STEEL BALLS',meal:'MEATBALLS'}

// A step consumes the previous step's physical output or installs it.
// Dialogue and cutscenes are consequences, never prerequisites.
export const repairSteps=[
 {target:'shaft',output:'DRAWING',flag:'traced'},
 {target:'keeper',input:'DRAWING',output:'RING',flag:'cut'},
 {target:'shaft',input:'RING',flag:'ring',film:'installRing'},
 {target:'lina',input:bearing.parts,flag:'repaired',film:'fitRing'}
]
