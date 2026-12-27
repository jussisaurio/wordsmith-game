import {plan,result} from './town-interaction-plans.js'
import {createMill,advanceMill} from './mill-power.js'
import {square,slot,inside,pack,towing} from './town-world.js'
import {itinerary} from './town-journey.js'
import {production,mixtures,commute} from './town-rules.js'
import {sites,obstructed,distance} from './town-map.js'

// Mounting a part and driving the mechanism are separate capabilities.
export function driveState(s,addr){
 const part=s.world.at(addr)
 if(!part)return 'empty'
 const drive=s.bindings.get(addr)?.f.drive
 return drive&&s.world.catalog.has(part.word,drive)?'running':'stalled'
}

export function nearby(s,room,n,tag,radius,before){
 const tags=Array.isArray(tag)?tag:[tag]
 return Object.keys(s.objects[room]).find(key=>{
  const item=s.world.at(square(room,key))
  if(distance(+key,n)>=radius)return false
  return [item,s.world.child(item)].some(it=>it&&
   !(before?.has(item)&&before.has(it))&&tags.some(t=>s.world.catalog.has(it.word,t)))
 })
}
function lure(s,instance){
 if(!instance?.f.lure)return
 const {room,n,f}=instance
 return nearby(s,room,n,f.lure,f.radius)
}
export function beeTarget(s,n=s.sites[s.room].hive){
 return lure(s,s.bindings.get(square(s.room,n)))
}

// A process owns its input, output and progress. Addresses include the room,
// so identical fixtures in different rooms never share a drive or timer.
function millInstance(world,rule){
 const input=square(rule.room,rule.input),outlet=square(rule.room,rule.outlet)
 const storage=slot(rule.room,rule.outlet,rule.slot)
 return {rule,input,outlet,storage,mill:createMill(),
  get drive(){return world.at(input)?.word??null},
  get milled(){return this.mill.progress===1},
  get bin(){return {amount:Number(!!world.at(storage))}}
 }
}
// A port stores one physical item. That item's capabilities can satisfy
// several requirements, but it can only be installed and removed once.
export function installedParts(world,room,n,ports){
 return ports.map(role=>world.at(slot(room,n,role))).filter(Boolean)
}
function kitchenInstance(world,rule,ports){
 const parts=()=>installedParts(world,rule.room,rule.work,ports)
 const port=name=>parts().find(item=>world.catalog.has(item.word,name))?.word??null
 return {rule,work:square(rule.room,rule.work),output:square(rule.room,rule.output),
  baking:0,bakeSource:null,baked:false,
  get heatingParts(){return parts()},
  get fuel(){return port('fuel')},
  get ignition(){return port('ignition')},
  get heat(){return Boolean(this.fuel&&this.ignition)}
 }
}
const address=(s,n)=>typeof n==='number'?square(s.room,n):n
export const millAt=(s,n)=>s.production.millIndex.get(address(s,n))
export const kitchenAt=(s,n)=>s.production.kitchenIndex.get(address(s,n))
function bind({world,bindings},{mills=production.mills,kitchens=production.kitchens}){
 const used=new Set()
 function index(instances,ports){
  const map=new Map()
  for(const instance of instances)for(const port of ports){
   const key=instance[port]
   if(used.has(key))throw Error('Two production ports at '+key)
   used.add(key)
   map.set(key,instance)
  }
  return map
 }
 const grinders=mills.map(rule=>millInstance(world,rule))
 const ovens=kitchens.map(rule=>kitchenInstance(world,rule,bindings.get(square(rule.room,rule.work))?.f.ports??[]))
 return {mills:grinders,kitchens:ovens,
  millIndex:index(grinders,['input','outlet']),kitchenIndex:index(ovens,['work','output'])}
}
// Boarding, stowage and dialogue share the same cargo manifest.
export function deckStations(s,fixture){
 return fixture.deck.map(id=>{
  const n=s.sites[s.room][id]
  return {id,n,cargo:s.world.at(square(s.room,n))}
 })
}
export const material=(s,item)=>s.world.child(item)||item
export function contents(s,word){
 const item=typeof word==='object'?word:s.world.held(word)||s.world.all().find(it=>it.word===word)
 if(!item||!s.world.catalog.props(item.word).capacity)return null
 const child=s.world.child(item)
 return {material:child?.word||null,amount:Number(!!child)}
}
export const loaded=(s,w)=>!!contents(s,w)?.amount
export const measure=load=>load?.material||'empty'

// Views are derived from ownership. The renderer cannot move an object by
// modifying a room snapshot or by changing the displayed contents of a cup.
export function processes(s,spec=production){
 s.production=bind(s,spec)
 const get=(name,read)=>Object.defineProperty(s,name,{get:read})
 get('crewReady',()=>s.awake&&!s.journey)
 // Legacy room art and story checks follow the original, first machine.
 const [mill]=s.production.mills,[oven]=s.production.kitchens
 for(const field of ['mill','drive','milled','bin'])get(field,()=>mill?.[field])
 for(const field of ['heatingParts','fuel','ignition','heat','baking','bakeSource','baked'])get(field,()=>oven?.[field])
 get('towed',()=>s.world.at(towing))
 get('cargo',()=>s.towed?.word||null)
 get('bag',()=>s.world.all().filter(it=>it.at===pack).map(it=>it.word))
 get('contents',()=>Object.fromEntries(s.world.all().filter(it=>s.world.catalog.props(it.word).capacity).map(it=>[it.word,contents(s,it)])))
 get('objects',()=>{
  const rooms=Object.fromEntries(Object.keys(s.sites||sites).map(room=>[room,{}]))
  for(const item of s.world.all()){
   const [kind,room,n,port]=item.at.split(':')
   if(kind==='tile'&&!port)(rooms[room]??={})[n]=item.word
  }
  return rooms
 })
 return s
}

// A mixture is an unordered pair of materials. Containers survive the transfer.
export function mixture(s,source,receiver){
 const incoming=material(s,source),current=s.world.child(receiver)
 if(!current||!incoming||incoming.id===current.id)return
 return mixtures.find(rule=>s.world.catalog.has(receiver.word,rule.vessel)
  &&s.world.catalog.fits(receiver.word,rule.product)
  &&rule.inputs.slice().sort().join('|')===[incoming.word,current.word].sort().join('|'))
}
// Preview the exact ownership edit that will be applied. A loaded
// source passes its contents and keeps the empty vessel.
function transferEdits(s,source,receiver){
 const load=material(s,source),current=s.world.child(receiver)
 const recipe=mixture(s,source,receiver)
 if(recipe)return {
  verb:'Mix',product:recipe.product,
  edits:[[load,null],[current,null],[recipe.product,inside(receiver)]]
 }
 if(current||!s.world.catalog.fits(receiver.word,load.word))return
 return {verb:load===source?'Put in':'Pour',product:load.word,edits:[[load,inside(receiver)]]}
}
export function transferPlan(s,source,receiver,action){
 if(!source||!receiver||source===receiver)return
 // Moving a load need not edit either vessel. Bind both references now
 // and refuse to publish if anything moves between preview and commit.
 if(s.world.byId(source.id)!==source||s.world.byId(receiver.id)!==receiver)return
 const move=transferEdits(s,source,receiver)
 if(!move)return
 const {verb,product,edits}=move
 const preview={...result(receiver.word,product),operation:verb}
 return plan(s,action??verb,edits,()=>verb==='Mix'?product:preview.label,preview)
}
function putInside(s,source,receiver){
 return transferPlan(s,source,receiver)?.commit()??false
}
export function pour(s,from,to){
 return putInside(s,s.world.held(from),s.world.held(to))
}
export function intoPack(s,item){
 if(!item)return false
 return s.world.apply([[item,pack]])?item.word:false
}
export function unpack(s,w){
 return intoPack(s,s.world.child(s.world.held(w)))
}
export function presentIngredient(s,word){
 return s.world.all().some(it=>(it.at===pack||it.at.startsWith('tile:'+s.room+':'))&&provides(material(s,it),word))
}
function provides(input,word){
 return input?.word===word||mixtures.some(rule=>rule.product===input?.word&&rule.inputs.includes(word))
}
function ingredient(s,kitchen,word){
 for(const n of kitchen.stations){
  const item=s.world.at(square(kitchen.room,n))
  const input=material(s,item)
  if(provides(input,word))return input
 }
}
export const ready=(s,k=s.production.kitchens[0])=>!!k&&!!ingredient(s,k.rule,k.rule.grain)
export const supplied=(s,k=s.production.kitchens[0])=>!!k&&!!ingredient(s,k.rule,k.rule.supply)

// Heat acts only on the contents of the vessel in the oven.
// Holding an item, fitting a shelf and tolerating heat are separate properties.
function bake(s,oven,dt,emit){
 const {work,output,rule}=oven
 if(oven.baked||!oven.heat||s.world.at(output))return false
 const vessel=s.world.at(work)
 if(!vessel||!s.world.catalog.has(vessel.word,rule.cookware))return false
 const input=s.world.child(vessel)
 if(input?.word!==rule.input)return false
 const starting=!oven.baking
 oven.bakeSource=rule.work
 oven.baking=Math.min(1,oven.baking+dt/rule.seconds)
 if(oven.baking===1)oven.baked=s.world.apply([[input,null],[rule.product,output]])
 if(!starting&&!oven.baked)return false
 emit?.({type:'process',room:rule.room,n:rule.work,effect:oven.baked?'bake':null})
 return true
}
export function notice(s,source,wake=true){
 if(s.awake||s.journey)return
 const reaction={source,elapsed:0,delay:commute.sniff}
 if(!wake){s.sniff=reaction;return}
 s.sniff=null
 const strides=itinerary(commute.rooms,commute.start,commute.end,s.world)
 s.journey={...reaction,strides}
}
export function matePose(s){
 const j=s.journey??s.sniff
 if(!j)return s.awake?{room:commute.rooms.at(-1),phase:'aboard',from:commute.end}
  :{room:commute.rooms[0],phase:'sleep',from:commute.start}
 const since=j.elapsed-j.delay
 const bedside={room:commute.rooms[0],from:commute.start,source:j.source}
 if(since<0)return {...bedside,phase:'sniff',u:j.elapsed/j.delay}
 if(since<commute.rise)return {...bedside,phase:'rise',u:since/commute.rise}
 const step=(since-commute.rise)/commute.stride
 return {...j.strides[Math.floor(step)],phase:'run',u:step%1}
}
function advanceCrew(s,dt){
 if(s.sniff){
  s.sniff.elapsed+=dt
  if(s.sniff.elapsed>=s.sniff.delay)s.sniff=null
  return
 }
 advanceJourney(s,dt)
}
function advanceJourney(s,dt){
 const j=s.journey
 if(!j)return
 // Reroute from the last reached tile if a new obstacle cuts the path.
 // If an entire doorway is sealed, wait until the player clears a tile.
 if(!j.strides){
  j.strides=itinerary(commute.rooms,commute.start,commute.end,s.world)
  if(!j.strides)return
 }
 const start=j.delay+commute.rise
 const first=Math.max(0,Math.floor((j.elapsed-start)/commute.stride))
 const last=Math.floor((j.elapsed+dt-start)/commute.stride)
 for(let i=first;i<=last&&i<j.strides.length;i++){
  const {room,from,to}=j.strides[i]
  if(!obstructed(s.world,room,to))continue
  const rest=itinerary(commute.rooms.slice(commute.rooms.indexOf(room)),from,commute.end,s.world)
  if(!rest)return
  j.strides.splice(i,Infinity,...rest)
 }
 j.elapsed+=dt
 if(j.elapsed>=j.delay)s.awake=true
 if(j.elapsed>=j.delay+commute.rise+j.strides.length*commute.stride)s.journey=null
}
export function advance(s,dt,emit){
 if(!Number.isFinite(dt)||dt<=0)return false
 advanceCrew(s,dt)
 let changed=false
 for(const m of s.production.mills){
  // A full outlet blocks a new batch. Completed wheels can still coast.
  if(!m.milled&&s.world.at(m.storage))continue
  if(!advanceMill(m.mill,m.drive,dt))continue
  const receiver=s.world.at(m.outlet)
  // A parked vessel obeys the same transfer and mixing rules as a held one.
  if(s.world.apply([[m.rule.product,m.storage]])&&receiver)putInside(s,s.world.at(m.storage),receiver)
  emit?.({type:'process',room:m.rule.room,n:m.rule.outlet,effect:'mill'})
  changed=true
 }
 for(const oven of s.production.kitchens)if(bake(s,oven,dt,emit))changed=true
 return changed
}
