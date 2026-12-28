import {pack,square,slot} from './town-world.js'
import {at} from './town-map.js'
import {no,ok} from './chapter-craft.js'
import {rooms,stock} from './venice-map.js'
import {parse,has} from './venice-words.js'
import {pastry,vessel,gilding,postalGauge} from './venice-rules.js'
import {scale,transport} from './venice-physics.js'
import {scenes} from './venice-lines.js'

const cargo=slot('post',rooms.post.sites.gauge,'cargo')
const counter=square('glassworks',rooms.glassworks.sites.pie)
const food=i=>[pastry.whole,pastry.pie].includes(parse(i?.word).base)
const bottle=i=>parse(i?.word).base===vessel.base
const say=dialogue=>ok('',null,{dialogue})
export const packed=(s,i)=>bottle(i)&&(s.flags.linaAboard||s.flags.pieLoaded)

export function packPair(s,a,b){
 if(!a||!b)return
 if(bottle(b))return bottle(a)?undefined:packPair(s,b,a)
 if(!bottle(a)||!food(b))return
 if(has(b.word,gilding)||has(a.word,gilding)||scale(b.word)*2>scale(a.word)*vessel.opening)return no()
 const result=s.commit([[b,cargo]],'load')
 if(result.ok)s.stage({pieLoaded:true})
 return result
}
export function entrust(item){
 if(item.at===counter&&food(item)&&!has(item.word,gilding))return scenes.loadPie
}
export function collectLunch(s){
 if(s.flags.pieLoaded)return
 const pie=[s.world.at(counter),...s.hand].find(food)
 if(!pie||has(pie.word,gilding)||scale(pie.word)!==1)return
 if(s.world.apply([[pie,cargo]])){
  s.stage({pieLoaded:true})
  if(pie.at===counter)s.queue.push(say(scenes.pieAboard))
 }
}
export function contents(s){
 const passengers=[s.flags.linaAboard?'Lina':'',s.world.at(cargo)?.word].filter(Boolean)
 return {amount:passengers.length,material:passengers.join(' + ')}
}
export function unpack(s){
 const pie=s.world.at(cargo)
 const result=s.commit(pie?[[pie,pack]]:[],'unload')
 if(result.ok)s.stage(pie?{pieLoaded:false}:{linaAboard:false})
 return result
}

export function welcome(cast){
 const queue=[]
 if(cast.welcomed&&!cast.pieLoaded)return queue
 if(cast.linaAboard||cast.pieLoaded)queue.push(ok('',null,{film:'reunion',cast}))
 if(cast.linaAboard&&!cast.welcomed)queue.push(say(scenes.reunion))
 if(cast.pieLoaded)queue.push(say(scenes.fullShare))
 return queue
}
// The edible part is consumed. Every other word travels back with the glass.
function leftovers(pie){
 if(!pie)return []
 const {base,traits}=parse(pie.word)
 const rest=base===pastry.whole?[[...traits,pastry.dish].join(' ')]:traits
 return [[pie,null],...rest.map(word=>[word,pack])]
}
function servePie(s,pie,mail=false){
 if(!pie)return ok()
 const pan=s.tile(rooms.light.sites.meal,'light')
 const send=mail&&!s.flags.linaHome&&pan?.word===stock.meal
 const result=s.commit([...leftovers(pie),...send?[[pan,pack]]:[]],'unload')
 if(result.ok&&send)s.queue.push(say(scenes.returnDish))
 if(result.ok)s.stage({pieLoaded:false,pieSent:true})
 return result
}
function deliver(s,glass){
 const cast=s.v,pie=s.world.at(cargo),passenger=cast.linaAboard
 if(!pie&&!passenger)return s.cross('light',at(7,7),glass)
 if(!glass||has(glass.word,gilding))return no()
 if(passenger&&!transport(glass.word))return no()
 if(!passenger&&scale(glass.word)*vessel.width>postalGauge)return no('The bottle is too wide for the opening.')
 const result=servePie(s,pie,!passenger)
 if(!result.ok)return result
 if(!passenger){
  s.queue.unshift(say(cast.linaHome?scenes.tinyShare:scenes.smallPie))
  return {...result,film:'parcel',cast}
 }
 const trip=s.cross('light',at(7,7),glass)
 s.stage({linaAboard:false,linaHome:true,welcomed:true})
 s.queue.push(...welcome(cast))
 return {...trip,cast}
}
export function postVisit(s,id,item){
 if(id==='lina'&&s.actor(id)&&food(item))return say(scenes.showPie)
 if((id==='keeper'||id==='linaLight'&&s.flags.linaHome)&&item){
  const pie=bottle(item)?s.world.at(cargo):item
  if(food(pie)){
   if(has(pie.word,gilding))return say(scenes.goldPie)
   const result=servePie(s,pie)
   if(!result.ok)return result
   const small=scale(pie.word)<1
   const dialogue=s.flags.linaHome?(small?scenes.tinyShare:scenes.fullShare):(small?scenes.smallPie:scenes.birthday)
   return {...result,dialogue}
  }
 }
 if(id==='gauge'||id==='postmistress'&&bottle(item)){
  if(item&&!bottle(item))return no()
  return deliver(s,item??s.hand.find(bottle))
 }
 if(!bottle(item))return
 if(id==='linaLight'&&s.actor(id)&&!s.flags.landed&&transport(item.word)){
  s.remember()
  const trip=s.cross('post',at(10,6),item)
  s.stage({linaHome:false})
  s.queue.push(say(scenes.returnLina))
  return trip
 }
 if(id==='lina'&&!s.flags.linaHome){
  if(!transport(item.word))return no()
  s.remember()
  s.cancel()
  s.stage({linaAboard:true})
  return say(scenes.inviteLina)
 }
 if(id==='beppe'){
  const pie=[s.world.at(counter),...s.hand].find(food)
  if(!pie)return
  const result=packPair(s,item,pie)
  return result.ok?{...result,dialogue:scenes.loadPie}:result
 }
}

// Returning the large bottle, restoring the ship and serving any packed pie
// are one transaction. Undo puts the passengers back in the loaded bottle.
export function land(s,ship,glass){
 const cast={...s.v,carrier:glass.word,linaAboard:!s.flags.linaHome}
 const [size,hull]=s.partsOf(ship)
 const pie=s.world.at(cargo)
 const result=s.commit([[glass,pack],[ship,null],[size.word,pack],
  [hull.word,square('light',rooms.light.sites.landing),hull.parts],...leftovers(pie)],'travel')
 if(!result.ok)return result
 s.travel('light',at(7,7))
 s.stage({boarded:false,loaded:false,landed:true,scouted:true,linaHome:true,linaAboard:false,
  welcomed:true,pieLoaded:false,pieSent:!!pie||!!cast.pieSent})
 s.queue.push(...welcome(cast),say(cast.repaired?scenes.readyPier:cast.ring?scenes.waiting:scenes.stalled))
 return {...result,film:'sail',cast}
}
