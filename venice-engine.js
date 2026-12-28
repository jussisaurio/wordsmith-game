import {repairVisit} from './venice-repairs.js'
import {rephrase} from './venice-saurus.js'
import {entrust,land,collectLunch,contents,packPair,packed,unpack,postVisit,welcome} from './venice-post.js'
import {afterEdit,salvageVisit} from './venice-race.js'
import {swimmers,kings,launch,gilding,vessel,breathing,divingBell} from './venice-rules.js'
import {ChapterCraft,no,ok} from './chapter-craft.js'
import {World,pack,square} from './town-world.js'
import {createCatalog} from './town-catalog.js'
import {at,nearbyTarget} from './town-map.js'
import {rooms,stock,labels,entries,edge,spot,route,floorTile,looseFloor} from './venice-map.js'
import {wordActors,lex,parse,has,isObject} from './venice-words.js'
import {shrinking,enlarging,clearsArch,manifest,transport,attached,scale} from './venice-physics.js'
import {neighbours,surfaces} from './venice-streets.js'
import {turns} from './dialogue-turns.js'
import {lines,scenes} from './venice-lines.js'

const catalog={...createCatalog(),join:lex.join,isObject}
export const title=item=>item.word
const place=(room,id)=>square(room,rooms[room].sites[id])
const initial=Object.fromEntries(Object.entries(rooms).map(([room,{sites}])=>[room,
 Object.fromEntries(Object.entries(sites).filter(([id])=>stock[id]).map(([id,n])=>[n,stock[id]]))]))
const people=new Set(['saurus','captain','pilot','groom','master','postmistress','keeper','gilder'])

const speak=dialogue=>ok('',null,{dialogue})
const movie=film=>ok('',null,{film})
const bare=item=>parse(item?.word).base
const modified=(item,adj)=>has(item?.word,adj)

export class Venice extends ChapterCraft {
 constructor(saved){
  super(lex)
  this.room=saved?.room??'quay'
  this.pos=saved?.pos??at(7,6)
  this.world=new World(catalog,initial)
  if(saved)this.world.restore(saved.world)
  this.flags={...saved?.flags}
  this.history=[]
  this.queue=[]
  this.cancel()
 }
 cancel(){this.selected=null;this.pending=null}
 save(){return {room:this.room,pos:this.pos,world:this.world.snapshot(),flags:{...this.flags}}}
 get goal(){
  const v=this.flags
  const mission='Get everyone back to the surface.'
  if(v.landed)return v.repaired?'Sail home with the captain at the lighthouse.':'Get the paddles turning so everyone can leave the lighthouse.'
  if(v.boarded)return mission
  const leads=[]
  if(!v.honoured)leads.push('Find the bear at the palace south of the quay.')
  else if(this.witness&&!v.abdicated)leads.push('Tell the bear what happened to the last king.')
  if(!v.awakeBill)leads.push('Captain Bill came down in a whirlpool too. Find him in the Hall of Gold under Chapel Bridge, north of the quay.')
  else if(!v.dotRide)leads.push('Bill offered you his lifeboat.')
  else leads.push('Get all thirty people out of Venice on the steamer.')
  if(!v.repaired&&(v.briefed||v.traced||v.askedRepair))leads.push('The steamer’s paddle shaft is jammed.')
  return [mission,...leads].join(' ')
 }
 keepExploring(){this.cancel()}
 canPlace(word){return isObject(word)&&!attached(word)}
 get witness(){return this.flags.awakeBill||this.flags.awakeWalrus}
 get v(){
  const word=(room,id)=>this.world.at(place(room,id))?.word??''
  const bottle=word('quay','dock')
  return {...this.flags,crowned:!this.flags.abdicated,steamer:word('quay','steamer')||word('light','landing'),bottle,docked:!!bottle,
   bridge:word('bridge','bridge'),deckhouse:word('bridge',this.flags.clearBridge?'museum':'deckhouse'),
   bell:word('bridge',this.flags.clearBell?'secured':'bell')}
 }
 intro(){this.stage({briefed:true});this.queue.push(speak(scenes.arrival));return movie('wreck')}
 nextScene(){return this.queue.shift()}
 // A word can change a speaker’s appearance without changing who is talking.
 speaker(id){
  const item=this.world.all().find(i=>wordActors[bare(i)]===id)
  const traits=parse(item?.word).traits
  const prefix=traits.join(' ').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())
  return {id,speaker:prefix?prefix+' '+labels[id]:labels[id],word:prefix?item.word:undefined}
 }
 actor(id){
  const v=this.flags
  if(id==='skipper')return v.landed?'captain':undefined
  if(v.landed&&['captain','groom','mateHome'].includes(id))return
  if(id==='lina'||id==='linaLight')return !v.linaAboard&&id===(v.linaHome?'linaLight':'lina')?'lina':undefined
  if(id==='vera'||id==='veraHall')return id===(v.clearBell?'veraHall':'vera')?'vera':undefined
  if(people.has(id)||Object.hasOwn(neighbours,id))return id
  if(id==='mate'&&!this.flags.abdicated)return 'king'
  if(id==='mateHome'&&this.flags.abdicated)return 'mate'
  if(id==='dot'&&this.flags.awakeBill)return 'dot'
  if(id===(this.flags.clearBell?'attendant':'porter'))return 'porter'
  const item=this.world.at(place(this.room,id))
  const royal=kings[bare(item)]
  if(royal&&!modified(item,gilding))return royal.actor
 }
 active(id){
  if(!id)return false
  if(this.actor(id)||this.world.at(place(this.room,id)))return true
  if(id==='haul')return this.flags.clearBridge&&!this.flags.clearBell
  return id==='dock'?!this.flags.landed:['shaft','cutter','gauge','bell','flag','rope'].includes(id)
 }
 site(n){
  const id=spot(this.room,n)
  return this.active(id)?id:undefined
 }
 surface(n){return surfaces[spot(this.room,n)]}
 walkable(n){return floorTile(this.room,n,id=>this.active(id)||!!surfaces[id])}
 route(n,radius){return this.flags.boarded?[]:route(this.room,this.pos,n,id=>this.active(id)||!!surfaces[id],radius)}
 isPassage(n){
  const v=this.v
  return ['steamer','landing'].includes(this.site(n))&&!v.loaded&&scale(v.steamer)>=1&&!has(v.steamer,gilding)
 }
 detachable(n){
  const item=this.tile(n)
  return !this.flags.boarded&&item&&attached(item.word)&&lex.split(item.word)?item:undefined
 }
 freeSource(n){
  const item=this.tile(n)
  return !this.flags.boarded&&!!item&&!attached(item.word)
 }
 label(n){
  const d=edge(this.room,n),id=this.site(n),item=this.tile(n)
  if(this.flags.boarded){
   if(this.flags.loaded&&id!=='dock')return 'Back out'
   if(!this.flags.loaded&&id!=='steamer')return 'Step ashore'
  }
  if(d)return rooms[this.room==='deck'&&this.flags.landed?'light':rooms[this.room][d]].name
  if(id==='bell'&&!this.flags.clearBridge)return 'Museum hull'
  if(item&&this.detachable(n))return title(item)
  if(this.actor(id))return labels[this.actor(id)]
  if(item)return title(item)
  return labels[id]??''
 }
 travel(room,pos){
  this.room=room;this.pos=pos;this.cancel()
  if(room==='quay'&&!this.flags.landed&&this.flags.abdicated&&this.flags.awakeBill&&!this.flags.passage){
   this.stage({passage:true})
   this.queue.push(speak(scenes.passage))
  }
  return ok('','travel')
 }
 // A returning crew member or a moving fixture can occupy the player's square.
 stage(changes){
  const before=this.v
  Object.assign(this.flags,changes)
  for(const key in changes)if(changes[key]===false)delete this.flags[key]
  // A conversation is a repeat only while its opening exchange still applies.
  for(const key of Object.keys(this.flags)){
   if(!key.startsWith('talk-'))continue
   const id=key.slice(5)
   if(JSON.stringify(lines(id,before))!==JSON.stringify(lines(id,this.v)))delete this.flags[key]
  }
  this.pos=nearbyTarget(this.pos,n=>this.walkable(n))??this.pos
 }
 commit(...args){
  const result=super.commit(...args)
  if(!result.ok)return result
  const v=this.v
  if(!v.clearBridge&&clearsArch(v.bridge,v.deckhouse)){
   const roof=this.world.at(place('bridge','deckhouse'))
   this.world.apply([[roof,place('bridge','museum')]])
   this.stage({clearBridge:true})
   result.effect='travel'
   result.drift=true
  }
  return afterEdit(this,result)
 }
 ring(){
  if(!this.flags.clearBridge||this.flags.clearBell)return no()
  const item=this.world.at(place('bridge','bell'))
  const result=this.commit([[item,place('bridge','secured')]],'install','The bell rings out over Venice.')
  if(result.ok)this.stage({clearBell:true})
  return result
 }
 talk(actor){
  this.cancel()
  const id=actor==='king'?'mate':actor
  if(id==='master'&&!this.flags.abdicated&&!this.flags.asked){
   this.flags.asked=true;return speak(scenes.brush)
  }
  const key='talk-'+id
  if(actor==='king'&&!this.flags[key]){
   this.flags[key]=true
   return speak(scenes.suspicion)
  }
  const result=lines(id,{...this.v,repeat:!!this.flags[key]})
  this.flags[key]=true
  return speak(result.flatMap(line=>turns(actor,line)))
 }
 // All on-site word edits use the same transaction as joins in the hand.
 // Effects read the changed object's traits after the edit, regardless of order.
 alter(there,item){
  const pair=lex.split(there.word)
  if(!item&&!pair)return no()
  const next=item?lex.join(item.word,there.word):pair[1]
  if(!next)return no()
  if(!item&&bare(there)===launch.base&&pair[0]===launch.size){
   const result=this.commit([[there,null],[pair[0],pack]],'split')
   if(!result.ok)return result
   this.stage({dotRide:true})
   this.queue.push(speak(scenes.dotRide))
   return movie('ride')
  }
  const edits=[[there,null],[next,there.at],item?[item,null]:[pair[0],pack]]
  const king=kings[bare(there)]
  const wake=king&&modified(there,gilding)&&!has(next,gilding)&&!this.flags[king.flag]
  if(wake&&king.gift)edits.push([king.gift,place('hall','launch')])
  const result=this.commit(edits,item?'join':'split',item?next:pair[0])
  if(!result.ok)return result
  if(wake){
   this.stage({[king.flag]:true})
   return {...result,dialogue:scenes[king.scene]}
  }
  if(parse(next).base===divingBell&&bare(there)!==divingBell)result.refit=true
  return result
 }
 ferry(id,there,item){
  const v=this.v
  if(id==='captain'&&!item){
   if(!v.briefed&&!v.ring&&!v.dotRide){
    this.stage({briefed:true})
    return speak(scenes.breakdown)
   }
   if(scale(v.steamer)<1)return movie('flood')
   if(!v.abdicated||!v.dotRide||!transport(v.bottle)||!this.hand.some(shrinking)||scale(v.steamer)!==1||has(v.steamer,gilding))
    return this.talk('captain')
   this.remember()
   this.stage({boarded:true})
   collectLunch(this)
   this.queue.push(speak(v.linaHome?scenes.confirm:scenes.confirmLina))
   return movie('board')
  }
  if(id==='steamer'&&!item&&this.isPassage(rooms.quay.sites.steamer))
   return this.travel('deck',entries.N)
  if(item&&bare(item)===vessel.base&&!v.docked)
   return this.commit([[item,place('quay','dock')]],'place',item.word)
  if(!there)return no()
  if(item)return this.alter(there,item)
  return this.alter(there)
 }
 // Once everyone is aboard only the hull and the glass are in reach.
 onDeck(id,item){
  const v=this.v
  const ship=this.world.at(place('quay','steamer')),glass=this.world.at(place('quay','dock'))
  if(!v.loaded){
   if(!item){
    if(id==='steamer')return this.talk('captain')
    this.remember()
    delete this.flags.boarded
    this.cancel()
    return ok('','unload')
   }
   if(id!=='steamer'||!shrinking(item))return no()
   const small=lex.join(item.word,ship.word)
   if(!small||!manifest(small,v.bottle,false).canLoad)return no()
   const result=this.alter(ship,item)
   if(!result.ok)return result
   this.stage({loaded:true})
   return movie('load')
  }
  if(item)return no()
  if(id!=='dock'){
   const result=this.alter(ship)
   if(result.ok)delete this.flags.loaded
   return result
  }
  return land(this,ship,glass)
 }
 combine(a,b){
  return packPair(this,a,b)??super.combine(a,b)
 }
 join(a,b,word,at){
  if((packed(this,a)||packed(this,b))&&parse(word).base!==vessel.base)return no()
  return super.join(a,b,word,at)
 }
 split(item,headAt){
  if(packed(this,item)&&!lex.split(item.word))return unpack(this)
  return super.split(item,headAt)
 }
 get inventory(){
  return super.inventory.map(i=>packed(this,i)?{...i,load:contents(this)}:i)
 }
 take(item){
  const meal=item.at===place('light','meal')&&item.word===stock.meal
  const result=this.commit([[item,pack]],'take',item.word)
  if(result.ok&&meal)result.dialogue=scenes.serving
  if(result.ok&&entrust(item))result.dialogue=entrust(item)
  return result
 }
 get bellReady(){
  const {bell,clearBell}=this.v
  return clearBell&&parse(bell).base===divingBell&&!has(bell,gilding)&&scale(bell)>=1
 }
 cross(dest,spawn,item){
  const outside=dest==='light'||this.room==='light'
  const gear=(item?[item]:this.hand).find(i=>transport(i.word)||!outside&&bare(i)===breathing&&!modified(i,gilding))
  const bell=!outside&&!item&&this.bellReady
  if(!bell&&!gear)return no('The passage is underwater.')
  if(outside)this.flags.scouted=true
  const film=outside?(dest==='light'?'scout':'home'):(dest==='hall'?'dive':'ascend')
  return {...this.travel(dest,spawn),film,gear:bell?undefined:gear.word}
 }
 exit(gate){
  const dest=rooms[this.room][gate]
  if(this.room==='deck')return this.flags.landed?this.travel('light',at(9,5)):this.travel(dest,at(10,5))
  if(this.room==='hall')return this.cross(dest,at(5,5))
  if(this.room==='light')return this.cross(dest,at(10,6))
  const arrival=this.travel(dest,entries[gate])
  if(dest==='palace'&&!this.flags.abdicated){
   const first=!this.flags.honoured
   if(this.witness){
    this.stage({honoured:true,abdicated:true})
    this.queue.push(speak(first?scenes.early:scenes.abdicate))
   }else if(first){
    this.stage({honoured:true})
    this.queue.push(speak(scenes.honour))
   }
  }
  return arrival
 }
 splitAt(n,source=this.tile(n)){
  if(!source||source!==this.tile(n)||this.flags.boarded)return no()
  if(this.detachable(n))return this.alter(source)
  if(!this.freeSource(n))return no()
  const head=this.partsOf(source)?.[1]?.word
  if(!head)return packed(this,source)?unpack(this):no()
  return this.split(source,this.canPlace(head)?source.at:pack)
 }
 visit(n,item=this.chosen){
  const gate=edge(this.room,n),id=this.site(n),there=this.tile(n),actor=this.actor(id)
  if(this.flags.boarded)return this.onDeck(id,item)
  if(gate)return item?no():this.exit(gate)
  if(actor==='saurus'&&item)return rephrase(this,item)
  const salvage=salvageVisit(this,id,item)??postVisit(this,id,item)
  if(salvage)return salvage
  if(id==='landing'&&!item)return this.travel('deck',entries.N)
  if(!item&&actor==='lina'&&id==='lina'&&this.flags.scouted&&!this.flags.welcomed&&!this.flags['talk-lina']){
   const greeting=this.talk(actor)
   return speak([...greeting.dialogue,...scenes.liftHome])
  }
  const repair=repairVisit(this,id,item)
  if(repair)return repair
  if(!item&&id==='deckhouse'&&!lex.split(there.word))return this.talk('bruna')
  if(!item&&id==='bell'&&this.flags.clearBridge&&!this.flags.clearBell&&!lex.split(there.word))return this.talk('porter')
  if(id==='rope'&&!item)return this.cross('bridge',at(5,5))
  if(this.freeSource(n)){
   if(!item)return this.take(there)
   const cargo=packPair(this,item,there)
   if(cargo)return cargo
   // Modifying a placed noun leaves it in place. A new noun goes to the pack.
   const word=lex.join(item.word,there.word)
   if(word&&parse(word).base===bare(there))return this.join(item,there,word,there.at)
   return this.combine(item,there)
  }
  if(id==='secured'&&!item&&this.bellReady)return this.cross('hall',at(7,8))
  if(id==='bell'){
   if(!this.flags.clearBridge)return this.talk('porter')
   if(this.flags.clearBell){
    const secured=this.world.at(place('bridge','secured'))
    if(item&&lex.join(item.word,secured.word))return this.alter(secured,item)
    return this.cross('hall',at(7,8),item)
   }
  }
  if(['dock','steamer','captain'].includes(id))return this.ferry(id,there,item)
  if(there&&attached(there.word)){
   if(actor&&!item&&(!parse(there.word).traits.length||swimmers[bare(there)]&&!modified(there,gilding)))return this.talk(actor)
   return this.alter(there,item)
  }
  if(actor)return this.talk(actor)
  if(!item)return ok('',null)
  if(!this.canPlace(item.word))return no()
  if(!looseFloor(this.room,n)||n===this.pos)return no()
  return this.commit([[item,square(this.room,n)]],'place',item.word)
 }
}
