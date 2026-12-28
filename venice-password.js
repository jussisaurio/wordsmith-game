import {equivalent} from './venice-synonyms.js'
import {crc,passwordCodec} from './password-codec.js'
import {Venice} from './venice-engine.js'
import {rooms,stock,spot,looseFloor} from './venice-map.js'
import {distance} from './town-map.js'
import {pack,square,slot} from './town-world.js'
import {lex,parse,has,isObject} from './venice-words.js'
import {scale,attached,enlarging,transport} from './venice-physics.js'
import {swimmers,launch,gilding,vessel,divingBell,prize,pastry,repairSteps} from './venice-rules.js'

function check(valid){if(!valid)throw Error('Invalid Venice password')}
const {uint,encode,decode}=passwordCodec({
 version:'V1.',limit:65536,canonical:true,check,
 checksum:(bytes,prefix)=>crc(bytes,crc(new TextEncoder().encode(prefix)))
})

// V1 indices are stable across changes to the order of the room definitions.
const places=['quay','bridge','palace','post','baths','hall','light','market','glassworks','deck','lair']
const flags=['clearBridge','clearBell','asked','tested','scouted','awakeBill','awakeWalrus','abdicated','dotRide','loaded','confirmed',
 ...'captain pilot groom porter master postmistress keeper gilder mate bill walrus dot'.split(' ').map(id=>'talk-'+id),'honoured','boarded','passage']
// The high bits select the layout. Never reorder published flags or words.
const clamLayout=1<<26,squidLayout=2*clamLayout,canalLayout=3*clamLayout,trophyLayout=4*clamLayout,glueLayout=5*clamLayout,saurusLayout=6*clamLayout
const repairLayout=7*clamLayout,handoffLayout=8*clamLayout
const saurusExtra=['linaHome','pieSent','linaAboard','pieLoaded',
 ...'lina beppe alba ida pia bruna vera'.split(' ').map(id=>'talk-'+id),'prize','talk-saurus','fed']
const extra=[...saurusExtra,'traced','ring','repaired','landed','welcomed','askedRepair','briefed','cut']
// Retired Ada conversation and pitch occupied bits 5 and 12.
const oldExtra=[...saurusExtra.slice(0,5),null,...saurusExtra.slice(5,-3),null]
const races=[undefined,'sisters','ida']
const oldRaces=[undefined,undefined,'sisters','ida','sisters']
// Old CLAM and CHAIR tags become SQUID and HEELS, even inside a crafted tree.
const words=['STEAMER','LOW BRIDGE','DECKHOUSE','BELL','FLOATING CANDLE','GIANT SQUID','HIGH HEELS','AIR HORN','DIVING BOARD',
 'FISH TANK','SUITCASE','GOLD PELICAN','GOLD WALRUS','BOTTLE','MINIATURE LIFEBOAT','AIR TANK','DIVING SUIT',
 ...'LOW BRIDGE FLOATING CANDLE GIANT SQUID HIGH HEELS AIR HORN DIVING BOARD FISH TANK SUIT CASE GOLD PELICAN WALRUS MINIATURE LIFEBOAT PIE DISH'.split(' '),'QUICKSILVER','QUICK','SILVER',...Object.keys(swimmers),'PLASTIC','TROPHY',
 'SUPERGLUE','SUPER','GLUE',
 'MERCURY','THERMOMETER','SPRING','AQUARIUM','CUP','PLANK','STAR','SEA','TRAVELLING','BAG','MODEL','FAST','HUGE','STONED','SKULL','CRANIUM',
 'STEEL','WOOL','MEAT','BALLS','DRAWING','RING']

// A bare spelling may have a natural seam. A crafted item also owns the
// particular trees of its two inputs. Preserve that distinction on undo.
function node(io,input,depth=0){
 check(depth<=8&&!input?.subject)
 const index=words.indexOf(input?.word)
 const tag=uint(io,input?.parts?1:index<0?0:index+2,words.length+1)
 if(tag>=2){
  const word=words[tag-2]
  check(io.legacy||!word.includes('SQUID'))
  return {word}
 }
 const split=input?.parts??lex.split(input?.word??'')?.map(word=>({word}))
 if(io.writing)check(split?.length===2)
 const parts=[node(io,split?.[0],depth+1),node(io,split?.[1],depth+1)]
 const [left,right]=parts.map(p=>p.word)
 // LOW HIGHCHAIR used to be legal while HIGH was part of the noun.
 if(io.old&&left==='LOW'&&right.endsWith('HIGH HEELS')){
  io.releaseLow=true
  return parts[1]
 }
 const legacy=io.legacy&&(left.includes('SQUID')||right.includes('SQUID'))||
  io.old&&(left==='FLOATING'||right.split(' ').includes('CANDLE')||right.startsWith('FLOATING '))
 const word=legacy?left+' '+right:lex.join(left,right)
 check(word&&(!io.writing||word===input.word))
 return tag?{word,parts}:{word}
}
const cargo=slot('post',rooms.post.sites.gauge,'cargo')
function address(io,value){
 const [,room,n]=value?.split(':')??[]
 const last=(io.beforeLair?places.length-1:places.length)*150+1
 const code=uint(io,value===cargo?last:value===pack?0:1+places.indexOf(room)*150+Number(n),last)
 if(code===last){check(!io.old&&(!io.writing||value===cargo));return cargo}
 const result=code?square(places[Math.floor((code-1)/150)],(code-1)%150):pack
 check(!io.writing||value===result)
 return result
}
function snapshot(io,s){
 const room=places[uint(io,places.indexOf(s?.room),places.length-1)]
 const pos=uint(io,s?.pos,149)
 const mask=keys=>keys.reduce((m,key,i)=>s?.flags[key]?m|1<<i:m,0)
 const bits=uint(io,handoffLayout+mask(flags),handoffLayout+clamLayout-1)
 const saved={}
 const restore=(keys,value)=>keys.forEach((key,i)=>{if(key&&value&1<<i)saved[key]=true})
 restore(flags,bits)
 io.beforeLair=bits<saurusLayout
 io.legacy=bits<trophyLayout
 io.additions=bits<glueLayout?['glue']:[]
 if(bits<canalLayout)io.additions.push('amalgam',...Object.values(swimmers))
 if(bits<saurusLayout){
  io.additions.push('starfish','skull')
  io.thermometer=bits>=canalLayout
 }
 if(bits<repairLayout)io.additions.push('wool','meal')
 io.old=bits<squidLayout
 io.original=bits<clamLayout
 if(!io.old){
  const keys=io.legacy?oldExtra:bits<repairLayout?saurusExtra:extra,results=io.legacy?oldRaces:races
  restore(keys,uint(io,mask(keys),(1<<keys.length)-1))
  const race=results[uint(io,results.indexOf(s?.flags.race),results.length-1)]
  if(race)saved.race=race
 }else{
  if(io.original)check(!saved.boarded&&!saved.passage)
  else uint(io,0,3) // The clam's race has no bearing on the new swimmers.
  if(saved.clearBridge)uint(io,0,20) // Retired winch countdown.
 }
 if(!saved.loaded&&uint(io,Number(s?.flags.loaded===false),1))saved.loaded=false
 const w=s?.world
 let next=uint(io,w?.next)
 const items=Array.from({length:uint(io,w?.items.length,maxItems)},(_,i)=>{
  const item=w?.items[i]
  return {id:uint(io,item?.id),at:address(io,item?.at),...node(io,item)}
 })
 if(bits<handoffLayout&&saved.traced){
  if(saved.ring)saved.cut=true
  else items.push({id:next++,word:'DRAWING',at:pack})
 }
 if(io.releaseLow)items.push({id:next++,at:pack,word:'LOW'})
 function journal(list){
  return Array.from({length:uint(io,list?.length,8192)},(_,i)=>node(io,list&&{word:list[i]}).word)
 }
 return {room,pos,flags:saved,world:{next,items,created:journal(w?.created),collected:journal(w?.collected)}}
}

function atoms(word){
 const canonical=equivalent[word]??word
 return lex.split(canonical)?.flatMap(atoms)??[canonical]
}
const maxItems=[...Object.values(stock),launch.model,prize].flatMap(atoms).length+1
function validate(game){
 const {flags:f,world,room,pos}=game
 check(game.walkable(pos))
 check(!f.clearBell||f.clearBridge)
 check(!f.abdicated||f.honoured)
 check(!f.dotRide||f.awakeBill)
 check(!game.witness||f.clearBell)
 check(!f.passage||f.abdicated&&f.awakeBill)
 check(room!=='hall'||f.clearBell)
 check(room!=='light'||f.scouted)
 const expected=Object.values(stock).flatMap(atoms)
 check(f.race!=='sisters'||f.prize)
 if(f.prize)expected.push(...atoms(prize))
 if(f.pieSent)expected.splice(expected.indexOf(pastry.pie),1)
 const pending=repairSteps.findIndex(step=>!f[step.flag])
 if(pending>=0){
  check(repairSteps.slice(pending).every(step=>!f[step.flag]))
  const output=repairSteps[pending-1]?.output
  if(output)expected.push(output)
 }
 if(f.repaired){
  for(const word of ['STEEL','BALLS'])expected.splice(expected.indexOf(word),1)
 }
 check(!!f.pieLoaded===!!world.at(cargo))
 check(!f.linaHome||!f.linaAboard)
 if(f.awakeBill)expected.push(...(f.dotRide?[launch.size]:atoms(launch.model)))
 const items=world.all()
 check(expected.sort().join('|')===items.flatMap(i=>atoms(i.word)).sort().join('|'))
 const anchors={...swimmers,
  [launch.base]:'launch',STEAMER:f.landed?'landing':'steamer',BRIDGE:'bridge',DECKHOUSE:f.clearBridge?'museum':'deckhouse',
  BELL:f.clearBell?'secured':'bell',[divingBell]:f.clearBell?'secured':'bell',PELICAN:'pelican',WALRUS:'walrus'
 }
 for(const {at,word} of items){
  const [,r,n]=at.split(':'),base=parse(word).base
  if(at===pack){check(!attached(word));continue}
  const site=spot(r,+n)
  if(attached(word)){
   check(site&&anchors[base]===site)
   if(base==='PELICAN'&&!f.awakeBill||base==='WALRUS'&&!f.awakeWalrus)check(has(word,gilding))
  }else if(site==='dock')check(base===vessel.base)
  else if(at===cargo)check(base===pastry.pie||base===pastry.whole)
  else check(looseFloor(r,+n))
 }
 const {steamer,bottle,docked}=game.v
 check(!f.boarded||room==='quay'&&f.abdicated&&f.dotRide&&docked&&(f.loaded||transport(bottle)))
 check(!f.loaded||f.boarded&&scale(steamer)<1&&!has(steamer,gilding))
 check(!f.confirmed)
 check(!f.landed||f.abdicated&&f.dotRide&&f.scouted&&f.welcomed&&f.linaHome&&!docked&&scale(steamer)===1&&!has(steamer,gilding))
}

export function encodeVenice(state){
 const io={writing:true,offset:0,bytes:[]}
 snapshot(io,state.save())
 return encode(io.bytes)
}
// V1 reserved spellings keep older playtest passwords readable. Retire the
// votive and its adjective, returning any other attached words to the pack.
function unpack(s){
 const retired=w=>w.split(' ').some(x=>x==='CANDLE'||x==='FLOATING')
 const world=s.world
 if(!world.items.some(i=>retired(i.word)))return s
 world.items=world.items.flatMap(item=>{
  if(!retired(item.word))return [item]
  const kept=item.word.split(' ').filter(x=>!retired(x))
  if(item.word.endsWith('CANDLE'))return kept.map(word=>({word,at:pack,id:world.next++}))
  return [{word:kept.join(' '),at:item.at,id:item.id}]
 })
 for(const key of ['created','collected'])world[key]=world[key].filter(w=>!retired(w))
 for(const item of world.items)if(!isObject(item.word))item.at=pack
 return s
}
// The old register and quay return sites are gone. Return their occupants
// to the Hall and move the former palace display to the baths. An old load
// could be made before the passengers gathered, so resume before boarding.
function migrate(s){
 const {flags,world}=s
 if(flags.abdicated)flags.honoured=true
 delete flags.loaded
 delete flags.confirmed
 // A player could have dropped another object under a new fixture.
 const occupied=new Set([square('baths',rooms.baths.sites.flag),
  ...['dot','attendant','rope'].map(site=>square('hall',rooms.hall.sites[site]))])
 for(const item of world.items){
  if(occupied.has(item.at))item.at=pack
  const {base}=parse(item.word)
  if(item.at===square('baths',81)&&base==='SUITCASE')item.at=square('deck',rooms.deck.sites.case)
  if(base==='PELICAN'&&(item.at===square('bridge',100)||item.at===square('quay',64)))
   item.at=square('hall',rooms.hall.sites.pelican)
  if(base==='WALRUS'&&item.at===square('bridge',102))item.at=square('hall',rooms.hall.sites.walrus)
 }
}
function upgrade(saved,original){
 const {world}=unpack(saved)
 if(original)migrate(saved)
 // The model used to be handed to the player. It now rests at the basin.
 const basin=square('hall',rooms.hall.sites.launch)
 const pie=square('glassworks',rooms.glassworks.sites.pie)
 // A new counter or actor may now stand on an old drop.
 for(const item of world.items){
  if(parse(item.word).base===launch.base)item.at=basin
  if(item.at===pack||attached(item.word))continue
  const [,room,n]=item.at.split(':')
  if(item.at!==pie&&(spot(room,+n)==='dock'||looseFloor(room,+n)))continue
  // Two GOLD pieces can exist, but only one can go in the pack.
  if(world.items.some(i=>i.at===pack&&i.word===item.word)){
   const free=Array.from({length:150},(_,i)=>i).find(i=>looseFloor(room,i)&&
    !spot(room,i)&&!world.items.some(other=>other.at===square(room,i)))
   check(free!=null)
   item.at=square(room,free)
  }else item.at=pack
 }
 world.items.push({id:world.next++,word:stock.pie,at:pie})
}
// Adjacent paving may already hold other drops. Search the entire room.
function nearest(n,eligible){
 return Array.from({length:150},(_,i)=>i).sort((a,b)=>distance(a,n)-distance(b,n)).find(eligible)
}
// Rehome loose drops from paving replaced by canals or permanent furniture.
function rebuild({world},additions){
 for(const item of world.items){
  if(item.at===cargo||attached(item.word)||!item.at.startsWith('tile:'))continue
  const [,room,index]=item.at.split(':'),n=Number(index)
  if((looseFloor(room,n)||spot(room,n)==='dock')&&!additions.includes(spot(room,n)))continue
  const free=nearest(n,i=>looseFloor(room,i)&&!spot(room,i)&&!world.items.some(other=>other.at===square(room,i)))
  check(free!=null)
  item.at=square(room,free)
 }
 for(const id of additions){
  const room=places.find(r=>Object.hasOwn(rooms[r].sites,id))
  world.items.push({id:world.next++,word:stock[id],at:square(room,rooms[room].sites[id])})
 }
}
// The former ending removed the bottle's size word. Restore it so the next
// tap can make the crossing again, this time to a playable landing.
function resumeVoyage({flags,world}){
 const glass=world.items.find(i=>i.at===square('quay',rooms.quay.sites.dock))
 const size=world.items.find(i=>i.at===pack&&enlarging(i))
 check(flags.loaded&&glass&&size)
 glass.word=lex.join(size.word,glass.word)
 check(transport(glass.word))
 world.items=world.items.filter(i=>i!==size)
 delete flags.confirmed
}
// Replace the retired swimmer only if the player already won or used
// its words. Leave an extracted GIANT wherever the player put it.
function retireSwimmer({flags,world}){
 const retired=word=>word.split(' ').includes('SQUID')
 const old=world.items.filter(i=>retired(i.word))
 check(old.length===1)
 const [item]=old
 world.items=world.items.filter(i=>i!==item)
 if(flags.race==='sisters'||item.word!=='GIANT SQUID'||world.created.includes('GIANT')){
  flags.prize=true
  const [before,after]=item.word.split('SQUID')
  const remainder=lex.split(prize)[1]
  world.items.push({id:item.id,at:pack,word:before+remainder})
  if(after)world.items.push({id:world.next++,at:pack,word:after.trim()})
 }
 for(const key of ['created','collected'])world[key]=world[key].filter(w=>!retired(w))
}
export function decodeVenice(code){
 try{
  const io={...decode(code),offset:0}
  const saved=snapshot(io)
  if(io.legacy)retireSwimmer(saved)
  if(io.old)upgrade(saved,io.original)
  if(io.additions.length)rebuild(saved,io.additions)
  if(io.additions.length&&saved.flags.confirmed)resumeVoyage(saved)
  if(io.thermometer)saved.world.items.push({id:saved.world.next++,at:pack,word:'THERMOMETER'})
  const game=new Venice(saved)
  if(io.additions.length&&!game.walkable(game.pos))
   game.pos=nearest(game.pos,n=>game.walkable(n))
  check(io.offset===io.bytes.length)
  validate(game)
  return game
 }catch{return null}
}
