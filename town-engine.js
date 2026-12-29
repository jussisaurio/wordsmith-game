import {canWordcraft} from './wedding-cast.js'
import {rotateBeacon,photograph,untintedViews} from './railway-photo.js'
import {depart,departureOffer,shownReaction,interjects} from './rail-story.js'
import {transcribe,homophone} from './gramophone.js'
import {plan,result,options,describe,choose} from './town-interaction-plans.js'
import {join,splits} from './spelling.js'
import {route,at,exits,names,sites,sources,floor,canPlace,distance} from './town-map.js'
import {dialogue,appendDialogue,reaction,failedOffer,resolveTalk,joke,isSpeaker} from './town-lines.js'
import {World,pack,towing,inside,square,slot} from './town-world.js'
import * as catalog from './town-catalog.js'
import {fixtures,commute,wedding} from './town-rules.js'
import {driveState,nearby,beeTarget,deckStations,installedParts,processes,notice,material,transferPlan,millAt,kitchenAt,intoPack,unpack} from './town-process.js'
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
 return processes({world:new World(definitions,layout,bindings),layout,sites:locations,bindings,
  deliveries:scenario.deliveries??[wedding],room:'mill',pos:at(7,6),
  get made(){return this.world.createdWords},conversations:{},mown:{},awake:false,ending:null},scenario.production)
}
export const tileItem=(s,n,room=s.room)=>s.world.at(square(room,n))
export const tile=(s,n)=>tileItem(s,n)?.word
import {possibleJoins,composed,combination,components,splitPlan} from './word-joins.js'
export {possibleJoins,combination} from './word-joins.js'
export function travel(s,to,pos){s.room=to;s.pos=pos}
const binding=(s,n,room=s.room)=>s.bindings.get(square(room,n))
export const suppliedItem=(s,n,room)=>{
 const source=binding(s,n,room)
 return source?.drawn?source.f.gift?.price:undefined
}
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
  if(n!==s.pos&&distance(n,origin)<radius&&!avoid.includes(square(s.room,n))&&!tile(s,n)&&floor(s.room,n)&&canPlace(s.room,n))candidates.push(n)
 }
 const nearest=candidates.sort((a,b)=>distance(a,origin)-distance(b,origin))[0]
 return nearest===undefined?null:square(s.room,nearest)
}
function change(s,edits,result=''){
 return settle(s,()=>edits.every(([,dest])=>dest!==undefined)&&s.world.apply(edits)?result:false)
}
const aside=word=>joke(word)||word
function splitEdits(s,a,headAt){
 if(!a||s.world.child(a))return false
 return splitPlan(a,components(a,w=>splits(w)[0]),({word},i,edits)=>{
  if(i===1&&headAt)return headAt
  return s.world.catalog.props(word).portable?pack:free(s,s.pos,edits.map(([,at])=>at))
 })
}
function split(s,a,headAt){
 const edits=splitEdits(s,a,headAt)
 return edits&&change(s,edits,splitParts(a).join('  +  '))
}
export function canSplitAt(s,n,item){
 const station=binding(s,n)
 // Only loose items on regular storage or floor can leave a piece behind.
 return (!station||station.f.surface&&!station.f.support)&&item===tileItem(s,n)&&
  !item.subject&&!s.world.child(item)&&!!splitParts(item)
}
export function splitAt(s,n,item){
 if(!item||pickup(s,n)!==item||!canSplitAt(s,n,item))return false
 return split(s,item,item.at)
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
function stowLuggage(s,room,table,moves){
 // The wedding changes who we control. Stow the old pack and clear
 // portable barriers while setting up, before pickups become unavailable.
 for(const item of s.world.all()){
  if(moves.some(([moving])=>moving===item))continue
  if(item.at===pack||item.at===towing||s.world.catalog.has(item.word,'obstacle')&&item.at.startsWith('tile:'))
   moves.push([item,slot(room,table,'luggage-'+item.id)])
 }
}
// A deliberate offer takes precedence over a suitable object nearby.
function offeredItem({s,f,held},{room,table,recipient,distance}){
 const source=held??s.world.at(towing)
 if(source)return material(s,source)
 for(const n of [table,s.sites[room][recipient]]){
  const local=nearby(s,room,n,f.receive,distance+1)
  if(local!=null)return material(s,tileItem(s,local,room))
 }
}
function deliveryMoves(s,order,gift){
 const {room,table,arrival}=order
 const cart=s.world.at(towing)
 const moves=[[gift,square(room,table)]]
 if(cart&&s.world.child(cart)===gift){
  const parking=free(s,order.parking,[square(room,arrival),square(room,table)])
  if(!parking)return
  moves.push([cart,parking])
 }
 if(order.finale)stowLuggage(s,room,table,moves)
 return moves
}
function delivery(ctx){
 const {s,n,f}=ctx
 const order=s.deliveries.find(d=>d.room===s.room&&(d.table===n||s.sites[d.room][d.recipient]===n))
 if(!order||s.ending)return
 const {room,table,recipient}=order
 const gift=offeredItem(ctx,order)
 if(!gift)return
 if(!s.world.catalog.has(gift.word,f.receive))return alternativeOffer(ctx,order,gift)
 const occupied=tileItem(s,table,room)
 if(occupied&&occupied!==gift){
  return plan(s,'Talk',null,()=>failedOffer(recipient,gift.word,'blocked',order.blocked))
 }
 const moves=deliveryMoves(s,order,gift)
 if(!moves)return
 return plan(s,'Give',moves,()=>{
  if(order.finale)s.ending=gift.word
  if(order.arrival!=null&&floor(room,order.arrival)&&!tile(s,order.arrival))s.pos=order.arrival
  return dialogue(recipient,order.line)
 })
}
export function outletItem(s,n,room=s.room){
 const outlet=binding(s,n,room)?.f.outlet
 return outlet&&s.world.at(slot(room,n,outlet))
}
// Track components through joins and drops. Material committed to a machine is spent.
function inCirculation(s,word){
 const contains=item=>item.word===word||item.parts?.some(contains)
 return s.world.all().find(item=>!item.at.endsWith(':service')&&contains(item))
}
// Preview, hold, drag and commit use the same validated ownership move.
// A guard, a locked machine or a conflicting item in the pack can all veto it.
const carryLocation=(s,item)=>heavy(s,s.world.child(item))?towing:pack
function pickupPlan(s,n){
 const {f,item:top}=target(s,n)
 if(!canWordcraft(s)||f.handover||locked({s,n,f})||f.guard&&!beeTarget(s,n))return
 const item=outletItem(s,n)??top??installedParts(s.world,s.room,n,f.ports??[]).at(-1)
 if(!item)return
 const dest=carryLocation(s,item)
 const action=plan(s,'take',[[item,dest]],()=>{
  if(f.mount)syncRotor(s,n)
  return dest===pack?item.word:''
 })
 if(action)return {item,commit:action.commit}
}
export const pickup=(s,n)=>pickupPlan(s,n)?.item
export const pickupWord=(s,n)=>pickup(s,n)?.word
export const pickupId=(s,n)=>pickup(s,n)?.id
function absent(s,{relocation}){
 if(!relocation)return false
 const {from,after,to}=relocation
 return s.room!==(s.visitedStops?.has(after)?to:from)
}
export function active(s,n){
 const f=ruleAt(s,n)
 if(absent(s,f)||f.afterWedding&&!s.ending)return false
 if(!canWordcraft(s))return !!(isSpeaker(binding(s,n)?.id)||Object.keys(exploration).some(role=>f[role]))
 if(f.requiresCrew&&!s.crewReady||f.output&&!tile(s,n))return false
 return !!(binding(s,n)?.id||tile(s,n))
}
export const splitParts=value=>value?.parts?.map(p=>p.word)??splits(value?.word??value)[0]
export function separate(s,key){
 if(!canWordcraft(s))return false
 const item=s.world.carried(key)
 if(item?.at===towing)return unload(s)
 return s.world.child(item)?unpack(s,key):split(s,item)
}
export function defaultAction(s,n,w){
 const f=ruleAt(s,n)
 if(w)return !binding(s,n)?.id&&!tile(s,n)?'place':'use'
 if(f.passage)return 'walk'
 if(f.operate)return 'use'
 // Mounted parts are detached deliberately. Loose cookware still lifts off.
 if(f.ports&&!tile(s,n))return 'use'
 return pickup(s,n)?'take':'use'
}
function take(s,n){
 return pickupPlan(s,n)?.commit()??false
}
function syncRotor(s,n){
 const machine=millAt(s,n)
 if(machine)advanceMill(machine.mill,machine.drive,0)
}
function mount({s,addr,n,item,held}){
 const machine=millAt(s,n)
 if(!machine)return
 if(item)return joins(s,held,item,addr,{accept:fitsAxle,after:()=>syncRotor(s,n)})
 if(!fitsAxle(held.word))return
 return plan(s,'Mount',[[held,addr]],()=>{syncRotor(s,n);return ''})
}
function receive(s,n,held,verb){
 const dest=square(s.room,n),item=s.world.at(dest)
 if(item)return transferPlan(s,held,item,verb)
 return plan(s,verb,[[material(s,held),dest]])
}
function recipient({s,f,held,id}){
 const name=f.deliveries[material(s,held).word]
 if(!name)return
 const n=s.sites[s.room][name]
 if(n==null)return
 const station=ruleAt(s,n)
 if(!tile(s,n)&&supported(s,station,held))return plan(s,'Give',[[held,square(s.room,n)]])
 if(tile(s,n)){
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
 if(supply)return transferPlan(s,supply,held,'Transfer')
 const offered=material(s,held)
 if(f.outlet&&offered!==held)return
 if(offered.word===(f.reservoir||f.material))return plan(s,'Transfer',[[offered,storage]])
 if(f.outlet&&!millAt(s,n)?.milled&&supported(s,f,held)&&!s.world.child(held))return plan(s,'Transfer',[[held,addr]])
}
// Gifts and commissioned items share the same one-shot ownership plan.
// A price is satisfied only by an explicit offer, never by talking.
function giftPlan({s,n,held,id},reply=dialogue(id)){
 const source=binding(s,n),gift=source?.f.gift
 if(gift?.room!==s.room||source.drawn&&!gift.again)return
 if(gift.price!==held?.word||s.world.child(held)||inCirculation(s,gift.word))return
 const moves=[[gift.word,pack]]
 if(held)moves.unshift([held,null])
 return plan(s,held?'Give':'Talk',moves,()=>{
  source.drawn=(source.drawn??0)+1
  const intro=appendDialogue(reply,...(gift.before??[]))
  const line=source.drawn===1?gift.first:gift.again
  return withExchange(intro,gift.word,line,gift.after,gift.price)
 })
}
function converse(s,id,w){
 const {reply,cursor}=resolveTalk(s,id,w)
 if(cursor)s.conversations[id]=cursor
 if(!w||cursor){
  const n=s.sites[s.room]?.[id]
  const gift=!w&&giftPlan({s,n,id},reply)
  if(gift)return gift.commit()
  if(ruleAt(s,n).departure)return {...reply,offer:departureOffer(s,n)}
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
 const subject=f.exposure
 return plan(s,'Inspect',null,()=>({sequence:'portrait',subject}))
}
function crossing({s,n,f}){
 if(!active(s,n))return
 const {to,spawn,sequence}=f.crossing
 const origin=s.pos
 return plan(s,'Inspect',null,()=>{
  travel(s,to,spawn)
  return {sequence,origin}
 })
}
function passage({s,f,n}){
 const gate=exits(s.room).find(e=>e.fixture&&e.n===n)
 if(!gate)return
 if(!s.crewReady)return plan(s,'Talk',null,()=>converse(s,f.speaker))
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
 if(absent(s,f)||f.afterWedding&&!s.ending)return true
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
 if(f.outlet&&!item)return take(s,n)
 const actions=rolePlans(ctx,canWordcraft(s)?activation:exploration)
 if(actions?.size)return choose(actions)
 return isSpeaker(id)?converse(s,id):false
}

// Pairing two held items is symmetric. Dropping onto a world vessel
// only transfers into the stationary receiver.
function joins(s,a,b,where,{accept,after}={}){
 if(!canWordcraft(s)||s.world.child(a)||s.world.child(b))return []
 const words=possibleJoins(a.word,b.word).filter(word=>!accept||accept(word))
 const dest=heavy(s,b)?pack:where
 return words.map(word=>plan(s,'Join',
  [[a,null],[b,null],composed(word,dest,a,b)],()=>{after?.();return aside(word)},result(word)))
}
// Operating a placed tool is directional. The product replaces the held input.
function press({s,item:tool,held:input}){
 if(!s.world.catalog.has(tool.word,'screwPress')||s.world.child(tool)||s.world.child(input))return
 const {extract:recipe,recoil}=s.world.catalog.props(input.word)
 const motion={motion:'press',tool:tool.id,input:input.word}
 if(recipe)return extract(s,input,recipe,motion)
 if(recoil)return plan(s,'Press',null,()=>({...motion,bounce:true,...recoil}),result(input.word))
 // Compression breaks an ordinary compound at its existing seam, including
 // nested words. Use the same ownership checks as a manual split.
 const edits=splitEdits(s,input)
 if(!edits)return
 const pieces=splitParts(input),text=pieces.join('  +  ')
 return plan(s,'Press',edits,()=>({...motion,pieces,text}),{label:text})
}
function extract(s,input,recipe,motion){
 // A Fauxnograph swap changes the spelling, not the available supply.
 const present=requested=>{
  for(const word of [requested,homophone(requested)]){
   if(!word)continue
   const item=inCirculation(s,word)
   if(item){
    s.world.duplicate(item,word,requested)
    return true
   }
  }
  return false
 }
 if(present(recipe.product))return
 // A compound that returns its input on splitting must not mint another
 // copy of the other component while that component is still available.
 const parts=splitParts(recipe.product)
 const yieldWord=parts?.includes(input.word)&&parts.find(w=>w!==input.word)
 if(yieldWord&&present(yieldWord))return
 const output=yieldWord?composed(recipe.product,input.at,input,{word:yieldWord}):[recipe.product,input.at]
 return plan(s,'Press',[[input,null],output],()=>{
  const counts=s.extractions??={}
  counts[input.word]=(counts[input.word]??0)+1
  return {...motion,text:recipe.product}
 },result(recipe.product))
}
function tint(s,slide,pigment){
 const subject=untintedViews[slide.subject]
 if(!subject||!s.world.catalog.has(pigment.word,'tint'))return
 return plan(s,'Tint',[[pigment,null],[slide,slide.at,null,subject]],()=>{
  s.tints=(s.tints??0)+1
  return ''
 },result(slide.word))
}
function pairActions(s,a,b,where,allowJoin=true){
 if(a===b)return options()
 return options(tint(s,a,b),tint(s,b,a),...(allowJoin?joins(s,a,b,where):[]),transferPlan(s,a,b),
  where===pack?transferPlan(s,b,a):null)
}
function service({s,n,f,held}){
 const target=slot(s.room,n,'service')
 if(s.world.at(target)||s.world.child(held)||!s.world.catalog.has(held.word,f.service))return
 return plan(s,'Service',[[held,target]],()=>({motion:'oil'}))
}
function pullLever({s,n}){
 return plan(s,'Pull',null,()=>{
  if(!s.world.at(slot(s.room,n,'service')))return {motion:'jam'}
  const lever=binding(s,n)
  lever.engaged=!lever.engaged
  return {motion:'throw'}
 })
}
function exhibit({s,f}){
 return plan(s,'Inspect',null,()=>({motion:f.exhibit,...(f.commentary?converse(s,f.commentary):{})}))
}
// The exchange commits once. Its cue controls when the player sees it.
function withExchange(reply,received,line,after=[],given){
 return {...appendDialogue(reply,line,...after),exchange:{page:reply.lines.length,received,given}}
}
// An owner releases the actual stock on their tile. An exchange leaves the
// payment there, so revisiting or reassembling the gift cannot renew stock.
function serve({s,id,f}){
 const {source,...offer}=f.serve
 const counter=target(s,s.sites[s.room][source])
 return handover(counter,{...offer,owner:id})
}
function handover(shop,terms=shop.f.handover){
 const {s,item,held,addr}=shop
 const {owner,stock,price,line,motion,before=[],after,keepPayment=true}=terms
 if(!held&&item?.word===stock&&terms.refusal)return plan(s,'Talk',null,()=>{
  // Handling property is contact with its owner, not a negotiation.
  s.conversations[shop.id]??={topic:'refused',voice:owner,trip:s.trips}
  return dialogue(owner,terms.refusal)
 })
 if(item?.word!==stock||held?.word!==price||s.world.child(held))return
 const moves=[[item,pack]]
 if(held)moves.push([held,keepPayment?addr:null])
 return plan(s,held?'Give':'Take',moves,()=>{
  s.conversations[shop.id]={topic:'exchanged',voice:owner,trip:s.trips}
  return {...withExchange(dialogue(owner,...before),stock,line,after,price),motion}
 })
}
const exploration={crossing,door,exposure,passage}
const activation={...exploration,handover,serve,exhibit,beacon:rotateBeacon,camera:photograph,service:pullLever,phonograph:transcribe,operate,receive:delivery}
// A cook uses the same visible worktop as the player. A partial order
// remains a normal pickup, even after leaving and coming back.
function recipe({s,f,item,held,addr}){
 const {owner,inputs,product,line}=f.recipe
 if(!inputs.includes(held.word)||s.world.child(held))return
 if(!item)return plan(s,'Place',[[held,addr]],()=>shownReaction(owner,held.word)?converse(s,owner,held.word):'')
 if(item.word===held.word||!inputs.includes(item.word)||s.world.child(item))return
 return plan(s,'Mix',[[held,null],[item,null],[product,addr]],()=>dialogue(owner,line),result(product))
}
function counter({s,f,held}){
 const worktop=target(s,s.sites[s.room][f.counter],held.id)
 return worktop.f.recipe?recipe(worktop):handover(worktop)
}
function dining(ctx){
 const {s,f,item,held}=ctx
 if(!s.world.catalog.has(held.word,'meal')||s.world.child(held))return
 if(item&&!s.world.catalog.has(item.word,'dinnerware'))return
 const {owner,line}=f.dining
 const garnish=s.world.catalog.props(held.word).garnish
 const edits=[[held,null]]
 if(garnish)edits.push([garnish,pack])
 return [plan(s,'Eat',edits,()=>{
  const meals=s.meals??={}
  meals[held.word]=(meals[held.word]??0)+1
  return garnish?withExchange(dialogue(owner),garnish,f.dining.leftover,[],held.word):dialogue(owner,line)
 }),placement(ctx)]
}
const offering={gift:giftPlan,handover,counter,recipe,dining,service,phonograph:transcribe,mount,reservoir:dispense,lure:offerLure,receive:delivery,recipient,passage:stow}
function rolePlans(ctx,handlers){
 const roles=Object.keys(handlers).filter(role=>ctx.f[role])
 if(roles.length)return options(...roles.flatMap(role=>handlers[role](ctx)))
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
 const speaker=isSpeaker(id)?id:shownReaction(f.attendant,held.word)&&f.attendant
 if(speaker)return options(plan(s,'Show',null,()=>converse(s,speaker,held.word)))
 if(f.surface&&carryLocation(s,held)!==towing)return
 // A dedicated fixture consumes the attempt even when its role rejects it.
 // Its contents cannot be edited behind the fixture's back.
 return actions
}
function directActions(ctx){
 const {s,item,held,addr,id,f}=ctx
 if(heavy(s,item)&&s.world.catalog.has(held.word,'cart')){
  return options(plan(s,'Load',[[held,towing],[item,inside(held)]]))
 }
 const loose=!id||f.surface&&!f.receive
 const actions=pairActions(s,held,item,addr,loose||heavy(s,item))
 const operation=loose&&press(ctx)
 if(operation)actions.set(operation.verb,operation)
 return actions
}
function installed({s,f,addr}){
 if(f.onInstall&&interjects(s,f.onInstall))return converse(s,f.onInstall)
 if(f.stall&&driveState(s,addr)==='stalled')return {motion:f.stall}
 return ''
}
const surface=({s,f,id,n})=>f.surface||!id&&canPlace(s.room,n)
function placement(ctx,after){
 const {s,item,f,held,addr,id,n}=ctx
 if(f.support&&supported(s,f,held)){
  const edits=[[held,addr]]
  if(item)edits.push([item,pack])
  return plan(s,item?'Swap':'Place',edits,()=>installed(ctx),result(held.word,s.world.child(held)?.word))
 }
 if(item||!surface(ctx))return
 const order=s.deliveries.find(d=>d.room===s.room&&d.table===n)
 return plan(s,'Place',[[held,addr]],after??(order?()=>reaction(order.recipient,held.word):null))
}
function worldActions(ctx){
 const {s,n,item,held,f}=ctx
 if(carryLocation(s,held)===towing&&!f.receive&&!f.passage){
  const parking=f.parking||floor(s.room,n)
  return parking?options(placement(ctx)):options()
 }
 if(f.input)return options(placement(target(s,s.sites[s.room][f.input],held.id)))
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
// A scene drag has a validated pickup source but is not yet in the pack.
// Preview only a placement on this square, never a proxy's remote target.
export function canPreviewPlacement(s,n,key){
 const ctx=target(s,n,key)
 if(ctx.item||!(surface(ctx)||ctx.f.support)||locked(ctx))return false
 if(!ctx.held){
  const item=s.world.byId(key)
  if(!item||!item.at.startsWith('tile:'+s.room+':'))return false
  const from=Number(item.at.split(':')[2])
  if(pickup(s,from)!==item)return false
  const path=route(s.room,s.pos,from,1,s.world)
  if(!path)return false
  // The pickup walk may put the player on the proposed drop square.
  if(path.length)ctx.s=Object.assign(Object.create(s),{pos:path.at(-1)})
  ctx.held=item
 }
 return worldActions(ctx).has('Place')
}
export const choices=(s,n,w)=>worldOutcomes(s,n,w).map(o=>o.key)
function inventoryActions(s,a,b){
 const left=s.world.held(a),right=s.world.held(b)
 if(!canWordcraft(s)||!left||!right)return new Map()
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
 if(verb==='depart'){
  if(!ctx.f.departure||distance(n,s.pos)>1||ctx.held)return false
  return depart(s)
 }
 if(verb==='take')return take(s,n)
 if(verb==='empty')return canWordcraft(s)&&intoPack(s,s.world.child(ctx.item))
 if(!ctx.held)return talkOrOperate(ctx)
 return settle(s,()=>choose(worldActions(ctx),verb))
}
