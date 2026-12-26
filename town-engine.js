import {transcribe} from './gramophone.js'
import {plan,result,options,describe,choose} from './town-interaction-plans.js'
import {join,splits} from './engine.js'
import {at,exits,names,unlocked,sites,sources,floor,canPlace,distance} from './town-map.js'
import {dialogue,reaction,failedOffer,talk,resolveTalk,joke,isSpeaker} from './town-lines.js'
import {World,pack,towing,inside,square,slot} from './town-world.js'
import * as catalog from './town-catalog.js'
import {fixtures,commute,wedding} from './town-rules.js'
import {nearby,beeTarget,deckStations,installedParts,processes,notice,material,transferPlan,millAt,kitchenAt,intoPack,unpack} from './town-process.js'
import {crank,advanceMill,fitsAxle} from './mill-power.js'
export {beeTarget,matePose,advance,loaded,contents,measure,pour,unpack} from './town-process.js'
export {desserts} from './town-catalog.js'
export {premise} from './town-lines.js'
export function start(definitions=catalog,layout=sources,scenario={}){
 const locations=scenario.sites??sites
 const bindings=new Map()
 for(const [room,points] of Object.entries(locations)){
  for(const [id,n] of Object.entries(points)){
   const address=square(room,n)
   const f=scenario.rules?.[room]?.[id]??fixtures[id]??{}
   bindings.set(address,{id,n,room,f})
  }
 }
 return processes({world:new World(definitions,layout),layout,sites:locations,bindings,
  deliveries:scenario.deliveries??[wedding],room:'mill',pos:at(7,6),
  get made(){return this.world.createdWords},conversations:{},awake:false,ending:null},scenario.production)
}
export const tileItem=(s,n,room=s.room)=>s.world.at(square(room,n))
export const tile=(s,n)=>tileItem(s,n)?.word
// Stable choices for either input order. Closed spellings lead the menu.
export function possibleJoins(a,b){
 return [...new Set([join(a,b),join(b,a)].filter(Boolean))].sort((x,y)=>x.length-y.length||x.localeCompare(y,'en'))
}
export const combination=(a,b)=>possibleJoins(a,b)[0]??null
function composed(word,at,a,b){
 const parts=join(a.word,b.word)===word?[a,b]:[b,a]
 return [word,at,Object.freeze(parts.map(item=>Object.freeze({word:item.word,parts:item.parts})))]
}
export function travel(s,to,pos){s.room=to;s.pos=pos}
const binding=(s,n,room=s.room)=>s.bindings.get(square(room,n))
const ruleAt=(s,n)=>binding(s,n)?.f||{}
// World edits replace immutable instances. React only to a newly placed
// item or newly added contents, not to everything still sitting nearby.
function settle(s,commit){
 if(s.awake||s.journey||s.room!==commute.rooms[0])return commit()
 const bed=binding(s,commute.start)
 if(!bed?.f.wake)return commit()
 const before=new Set(s.world.all())
 const result=commit()
 if(result===false)return result
 const {room,n,f}=bed
 const wake=nearby(s,room,n,f.lure,f.radius,before)
 const source=wake??nearby(s,room,n,f.sniff,f.radius,before)
 if(source!=null)notice(s,Number(source),wake!=null)
 return result
}
function free(s,origin=s.pos,avoid=[],radius=Infinity){
 const candidates=[]
 for(let n=0;n<150;n++){
  if(n!==s.pos&&distance(n,origin)<radius&&!avoid.includes(n)&&!tile(s,n)&&floor(s.room,n)&&canPlace(s.room,n))candidates.push(n)
 }
 const nearest=candidates.sort((a,b)=>distance(a,origin)-distance(b,origin))[0]
 return nearest===undefined?null:square(s.room,nearest)
}
function change(s,edits,result=''){
 return settle(s,()=>edits.every(([,dest])=>dest!==undefined)&&s.world.apply(edits)?result:false)
}
const aside=word=>joke(word)||word
function combineItems(s,a,b,to,word=combination(a?.word,b?.word)){
 if(!a||!b||s.world.child(a)||s.world.child(b))return false
 if(!word||!s.world.apply([[a,null],[b,null],composed(word,to,a,b)]))return false
 return aside(word)
}
export function edit(s,[first,second]){
 const a=s.world.held(first)
 if(!a||s.world.child(a))return false
 if(second)return combineItems(s,a,s.world.held(second),pack)
 const parts=splitParts(a)
 if(!parts)return false
 const edits=parts.map((word,i)=>[word,s.world.catalog.props(word).portable?pack:free(s),a.parts?.[i].parts])
 if(edits.some(([,dest])=>!dest))return false
 return change(s,[[a,null],...edits],parts.join('  +  '))
}
function heavy(s,item){
 return item&&!s.world.catalog.props(item.word).portable
}
export function park(s,n){
 const cart=s.world.at(towing)
 const dest=n===undefined?free(s):floor(s.room,n)&&canPlace(s.room,n)&&square(s.room,n)
 return cart&&dest?change(s,[[cart,dest]]):false
}
export function unload(s){
 const cart=s.world.at(towing),load=s.world.child(cart)
 const dest=free(s)
 if(!cart||!load||!dest)return false
 return change(s,[[cart,pack],[load,dest]])
}
function alternativeOffer(ctx,order,gift){
 const {s,n,f}=ctx
 const related=order.alternatives?.some(tag=>s.world.catalog.has(gift.word,tag))
 const containsGoal=splitParts(gift)?.some(word=>s.world.catalog.has(word,f.receive))
 if(!related&&!containsGoal)return
 const decline=()=>failedOffer(order.recipient,gift.word,'declined')
 // Placing an item succeeds independently of the recipient accepting it.
 return (n===order.table&&placement(ctx,decline))||plan(s,'Show',null,decline)
}
function delivery(ctx){
 const {s,n,f,held}=ctx
 const order=s.deliveries.find(d=>d.room===s.room&&(d.table===n||s.sites[d.room][d.recipient]===n))
 if(!order||s.ending)return
 const {room,table,recipient,distance}=order
 const cart=held&&held.at!==towing?null:s.world.at(towing)
 const local=nearby(s,room,table,f.receive,distance+1)??nearby(s,room,s.sites[room][recipient],f.receive,distance+1)
 const gift=material(s,cart||held||tileItem(s,local,room))
 if(!gift)return
 if(!s.world.catalog.has(gift.word,f.receive))return alternativeOffer(ctx,order,gift)
 const occupied=tileItem(s,table,room)
 if(occupied&&occupied!==gift){
  return plan(s,'Talk',null,()=>failedOffer(recipient,gift.word,'blocked',order.blocked))
 }
 const moves=[[gift,square(room,table)]]
 if(cart){
  const parking=free(s,order.parking,[order.arrival,table])
  if(!parking)return
  moves.push([cart,parking])
 }
 return plan(s,'Give',moves,()=>{
  s.ending=gift.word
  if(order.arrival!=null&&floor(room,order.arrival)&&!tile(s,order.arrival))s.pos=order.arrival
  return dialogue(recipient,order.line)
 })
}
export function outletItem(s,n,room=s.room){
 const outlet=binding(s,n,room)?.f.outlet
 return outlet&&s.world.at(slot(room,n,outlet))
}
function sourceAt(s,n){
 const f=ruleAt(s,n)
 const supply=outletItem(s,n)
 if(supply)return supply
 const ports=[...(f.ports||[])].reverse()
 return s.world.at(square(s.room,n))||ports.map(key=>s.world.at(slot(s.room,n,key))).find(Boolean)
}
export function pickupWord(s,n){
 const {f}=target(s,n)
 if(locked({s,n,f})||f.guard&&!beeTarget(s,n))return
 const item=sourceAt(s,n)
 if(item&&s.world.catalog.props(item.word).portable)return item.word
}
export const pickupId=(s,n)=>sourceAt(s,n)?.id
export function active(s,n){
 const f=ruleAt(s,n)
 if(f.requiresCrew&&!s.crewReady||f.output&&!tile(s,n))return false
 return !!(binding(s,n)?.id||tile(s,n))
}
export const splitParts=value=>value?.parts?.map(p=>p.word)??splits(value?.word??value)[0]
export function separate(s,key){
 const item=s.world.carried(key)
 if(item?.at===towing)return unload(s)
 return s.world.child(item)?unpack(s,key):edit(s,[key])
}
export function defaultAction(s,n,w){
 const f=ruleAt(s,n)
 if(w)return !binding(s,n)?.id&&!tile(s,n)?'place':'use'
 if(f.passage||f.lock&&unlocked(s.world,s.room,n))return 'walk'
 if(f.operate)return 'use'
 // Mounted parts are detached deliberately. Loose cookware still lifts off.
 if(f.ports&&!tile(s,n))return 'use'
 return sourceAt(s,n)?'take':'use'
}
function take(s,n,f){
 const target=sourceAt(s,n)
 if(!target||f.guard&&!beeTarget(s,n))return false
 if(heavy(s,s.world.child(target)))return change(s,[[target,towing]])
 const result=intoPack(s,target)
 if(f.mount)syncRotor(s,n)
 return result
}
function syncRotor(s,n){
 const machine=millAt(s,n)
 if(machine)advanceMill(machine.mill,machine.drive,0)
}
function mount({s,addr,n,item,held}){
 const machine=millAt(s,n)
 if(!machine)return
 const rotor=item?combination(held.word,item.word):held.word
 if(!fitsAxle(rotor))return
 const edits=item?[[held,null],[item,null],composed(rotor,addr,held,item)]:[[held,addr]]
 return plan(s,'Mount',edits,()=>{
  syncRotor(s,n)
  return item?aside(rotor):''
 })
}
function transfer(s,from,to,verb){
 const move=transferPlan(s,from,to)
 if(!move)return
 const preview=result(to.word,move.product)
 return plan(s,verb??move.verb,move.edits,()=>move.verb==='Mix'?move.product:preview.label,preview)
}
function receive(s,n,held,verb){
 const dest=square(s.room,n),item=s.world.at(dest)
 if(item)return transfer(s,held,item,verb)
 return plan(s,verb,[[material(s,held),dest]])
}
function recipient({s,f,held,id}){
 const name=f.deliveries[material(s,held).word]
 if(!name)return
 const n=s.sites[s.room][name]
 if(n==null)return
 const station=ruleAt(s,n)
 if(!tile(s,n)&&supported(s,station,held))return plan(s,'Give',[[held,square(s.room,n)]])
 if(tile(s,n)||station.accept){
  const action=receive(s,n,held,'Give')
  if(action)return action
 }
 const surface=Object.values(s.sites[s.room]).find(k=>ruleAt(s,k).surface&&!tile(s,k))
 if(surface!=null)return receive(s,surface,held,'Give')
 return plan(s,'Talk',null,()=>failedOffer(id,material(s,held).word,'blocked',f.blocked))
}
function dispense({s,n,f,held,addr}){
 const storage=f.outlet?slot(s.room,n,f.outlet):addr
 const supply=s.world.at(storage)
 if(supply)return transfer(s,supply,held,'Transfer')
 const offered=material(s,held)
 if(f.outlet&&offered!==held)return
 if(offered.word===(f.reservoir||f.material))return plan(s,'Transfer',[[offered,storage]])
 if(f.outlet&&!millAt(s,n)?.milled&&supported(s,f,held)&&!s.world.child(held))return plan(s,'Transfer',[[held,addr]])
}
function converse(s,id,w){
 const {reply,cursor}=resolveTalk(s,id,w)
 if(!w){
  if(cursor)s.conversations[id]=cursor
  const trip=exits(s.room).find(e=>e.fixture&&ruleAt(s,e.n).speaker===id)
  if(trip&&s.crewReady)return {...reply,offer:{label:'Sail to '+names[trip.to],direction:trip.d,decline:'Stay'}}
 }
 return reply
}
function door({s,n}){
 const gate=exits(s.room).find(e=>e.n===n)
 if(gate)return plan(s,'Enter',null,()=>{travel(s,gate.to,gate.spawn);return ''})
}
function exposure({s,f}){
 return plan(s,'Inspect',null,()=>{
  const {before,after,to,spawn}=f.exposure
  if(!s.ending)return {sequence:'portrait',subject:before}
  const origin=s.pos
  travel(s,to,spawn)
  return {sequence:'exposure',subject:after,origin}
 })
}
function passage({s,f,n}){
 const gate=exits(s.room).find(e=>e.fixture&&e.n===n)
 if(!gate)return
 if(!s.crewReady)return plan(s,'Talk',null,()=>talk(s,f.speaker))
 // The vessel and all its occupied stations move in a single transaction.
 // Children stay attached by instance ID, even on the return trip.
 const moves=[]
 for(const {id,cargo} of deckStations(s,f)){
  if(!cargo)continue
  const destination=s.sites[gate.to][id]
  if(destination==null)return
  moves.push([cargo,square(gate.to,destination)])
 }
 return plan(s,'Board',moves,()=>{travel(s,gate.to,gate.spawn);return ''})
}
function stow({s,f,held}){
 for(const {n,cargo} of deckStations(s,f)){
  if(n==null||cargo)continue
  const station=target(s,n,held.id)
  if(station.f.surface)return placement(station)
 }
}
function offerLure({s,n,f,held,item,addr}){
 if(!item&&s.layout[s.room]?.[n]===held.word&&!s.world.child(held))return plan(s,'Offer',[[held,addr]])
 if(![f.lure,...(f.sniff??[])].some(tag=>s.world.catalog.has(material(s,held).word,tag)))return
 const dest=free(s,n,[],f.radius)
 if(dest)return plan(s,'Offer',[[held,dest]])
}
function supported(s,f,held){
 const {props,has}=s.world.catalog
 return f.support==='container'?props(held.word).capacity>0:has(held.word,f.support)
}
function target(s,n,w){
 const addr=square(s.room,n),id=binding(s,n)?.id
 return {s,n,addr,id,f:ruleAt(s,n),item:s.world.at(addr),held:s.world.carried(w)}
}
function locked({s,n,f}){
 if(f.requiresCrew&&!s.crewReady||f.final&&s.ending)return true
 const oven=kitchenAt(s,n)
 return !!(oven?.baking&&!oven.baked&&oven.rule.work===n)
}
function operate({s,n,item}){
 const machine=millAt(s,n)
 if(!machine||!item||machine.milled)return
 return plan(s,'Crank',null,()=>{
  crank(machine.mill,item.word)
  return ''
 })
}
function talkOrOperate(ctx){
 const {s,n,id,f,item}=ctx
 if(f.outlet&&!item)return take(s,n,f)
 const action=rolePlans(ctx,activation)?.values().next().value
 if(action)return action.commit()
 return isSpeaker(id)?converse(s,id):false
}

// Pairing two held items is symmetric. Dropping onto a world vessel
// only transfers into the stationary receiver.
function joins(s,a,b,where){
 if(s.world.child(a)||s.world.child(b))return []
 const words=possibleJoins(a.word,b.word)
 const dest=heavy(s,b)?pack:where
 return words.map(word=>plan(s,'Join',
  [[a,null],[b,null],composed(word,dest,a,b)],()=>aside(word),result(word)))
}
function pairActions(s,a,b,where,allowJoin=true){
 if(a===b)return options()
 return options(...(allowJoin?joins(s,a,b,where):[]),transfer(s,a,b),
  where===pack?transfer(s,b,a):null)
}
function supply({s,n,f,held}){
 if(material(s,held).word===f.accept)return receive(s,n,held,'Supply')
}
function unlock({s,held,f,n}){
 const latch=slot(s.room,n,'lock')
 if(s.world.at(latch)||!s.world.catalog.has(held.word,f.lock)||s.world.child(held))return
 return plan(s,'Unlock',[[held,latch]],()=>({unlocked:true}))
}
const activation={phonograph:transcribe,door,exposure,passage,operate,receive:delivery}
const offering={lock:unlock,phonograph:transcribe,mount,accept:supply,reservoir:dispense,lure:offerLure,receive:delivery,recipient,passage:stow}
function rolePlans(ctx,handlers){
 const roles=Object.keys(handlers).filter(role=>ctx.f[role])
 if(roles.length)return options(...roles.map(role=>handlers[role](ctx)))
}
function fixtureActions(ctx){
 const {s,n,f,held,item,id}=ctx
 const roles=f.ports?.filter(tag=>s.world.catalog.has(held.word,tag))
 if(roles?.length){
  const parts=installedParts(s.world,s.room,n,f.ports)
  if(parts.some(part=>roles.some(tag=>s.world.catalog.has(part.word,tag))))return options()
  return options(plan(s,'Install',[[held,slot(s.room,n,roles[0])]]))
 }
 if(f.outlet&&(!item||s.world.at(slot(s.room,n,f.outlet))))return options(dispense(ctx))
 const actions=rolePlans(ctx,offering)
 if(actions?.size)return actions
 if(isSpeaker(id))return options(plan(s,'Show',null,()=>converse(s,id,held.word)))
 if(f.surface&&held.at!==towing)return
 // A dedicated fixture consumes the attempt even when its role rejects it.
 // Its contents cannot be edited behind the fixture's back.
 return actions
}
function directActions({s,item,held,addr,id}){
 if(heavy(s,item)&&s.world.catalog.has(held.word,'cart')){
  return options(plan(s,'Load',[[held,towing],[item,inside(held)]]))
 }
 return pairActions(s,held,item,addr,!id||heavy(s,item))
}
function placement({s,item,f,held,addr,id,n},after){
 if(f.support&&supported(s,f,held)){
  const edits=[[held,addr]]
  if(item)edits.push([item,pack])
  return plan(s,item?'Swap':'Place',edits,null,result(held.word,s.world.child(held)?.word))
 }
 if(item||!(f.surface||!id&&canPlace(s.room,n)))return
 const order=s.deliveries.find(d=>d.room===s.room&&d.table===n)
 return plan(s,'Place',[[held,addr]],after??(order?()=>reaction(order.recipient,held.word):null))
}
function worldActions(ctx){
 const {s,n,item,held,f}=ctx
 if(held.at===towing&&!f.receive&&!f.passage){
  const parking=f.parking||floor(s.room,n)
  return parking?options(placement(ctx)):options()
 }
 const fixture=fixtureActions(ctx)
 if(fixture)return fixture
 const actions=options(placement(ctx))
 if(!item)return actions
 const direct=directActions(ctx)
 return direct.has('Mix')?direct:new Map([...actions,...direct])
}
export function worldOutcomes(s,n,w){
 const ctx=target(s,n,w)
 return !ctx.held||locked(ctx)?[]:describe(worldActions(ctx))
}
export const choices=(s,n,w)=>worldOutcomes(s,n,w).map(o=>o.key)
function inventoryActions(s,a,b){
 const left=s.world.held(a),right=s.world.held(b)
 if(!left||!right)return new Map()
 return left.id<right.id?pairActions(s,left,right,pack):pairActions(s,right,left,pack)
}
export const pairOutcomes=(s,a,b)=>describe(inventoryActions(s,a,b))
export const pairChoices=(s,a,b)=>[...inventoryActions(s,a,b).keys()]
export function pair(s,a,b,action){
 return choose(inventoryActions(s,a,b),action)
}
export function interact(s,n,verb='use',w){
 const ctx=target(s,n,w)
 if(locked(ctx)||w&&!ctx.held)return false
 if(verb==='take')return take(s,n,ctx.f)
 if(verb==='empty')return intoPack(s,s.world.child(ctx.item))
 if(!ctx.held)return talkOrOperate(ctx)
 return settle(s,()=>choose(worldActions(ctx),verb))
}
