import {takeQuick} from './venice-route.js'
import {sites,shapeAt} from '../town-geometry.js'
import {start,splitParts} from '../town-engine.js'
import {names} from '../town-map.js'
import {Venice} from '../venice-engine.js'
import {rooms,labels,stock} from '../venice-map.js'
import {vessel,prize,giant} from '../venice-rules.js'
const mounts={dock:[vessel.base]}

// Read actual starting inventories. Do not keep a second list of pickup sites.
export function placements(states=[start(),new Venice()]){
 const rows=[]
 for(const s of states){
  const venice=s instanceof Venice
  for(const item of s.world.all()){
   const [where,room,index]=item.at.split(':')
   if(where!=='tile')throw Error('Unreviewed source address: '+item.at)
   const n=Number(index),word=item.word
   const parts=(venice?s.lex.split(word):splitParts(item))??[]
   const key=[venice?'venice':'town',room,n%15,Math.floor(n/15),word,...parts].join('/')
   rows.push({s,venice,room,n,word,parts,key,title:venice?rooms[room].name:names[room]})
  }
 }
 return rows
}

export function gaps(rows,notes){
 const keys=new Set(rows.map(r=>r.key))
 return [...rows.filter(r=>!notes[r.key]?.trim()).map(r=>'Needs placement review: '+r.key),
  ...Object.keys(notes).filter(key=>!keys.has(key)).map(key=>'Stale placement: '+key)]
}


// Walk the actual interaction maps independently of the item inventory.
// Include occupied fixtures as well as empty ones.
export function fixtures(){
 const rows=[]
 const towing=new Venice()
 towing.travel('glassworks',67)
 takeQuick(towing)
 towing.travel('deck',127)
 towing.splitAt(rooms.deck.sites.glue)
 towing.travel('baths',88)
 towing.visit(rooms.baths.sites.alba,towing.world.held('QUICK'))
 towing.visit(rooms.baths.sites.alba,towing.world.held('SUPER'))
 towing.visit(rooms.baths.sites.flag)
 towing.split(towing.world.held(prize))
 towing.room='bridge'
 const {bridge,deckhouse,haul}=rooms.bridge.sites
 towing.visit(bridge)
 towing.visit(deckhouse,towing.world.held('LOW'))
 const cleared=new Venice(towing.save())
 cleared.visit(haul,cleared.world.held(giant))
 if(!cleared.v.clearBell)throw Error('Missing cleared bridge review')
 const hall=new Venice(cleared.save())
 hall.room='hall'
 const offered=new Venice(hall.save())
 offered.visit(rooms.hall.sites.pelican)
 if(!offered.v.awakeBill)throw Error('Missing launch review')
 const changes={bridge:[towing,cleared],hall:[offered]}
 for(const venice of [false,true]){
  for(const [room,data] of Object.entries(venice?rooms:sites)){
   const scene=venice?(room==='hall'?hall:new Venice()):start()
   scene.room=room
   const stages=[scene,...(changes[room]??[])]
   for(const [id,n] of Object.entries(venice?data.sites:data)){
    if(venice?stock[id]:shapeAt(room,n)?.actor)continue
    const s=venice?stages.find(state=>state.site(n)&&!state.actor(id)):scene
    if(!s)continue
    const accepted=venice?mounts[id]??[]:[]
    const label=venice?s.label(n)||labels[id]||id:id
    const key=[venice?'venice':'town',room,n%15,Math.floor(n/15),'@'+id,...(venice?[label]:[]),...accepted].join('/')
    rows.push({s,venice,room,n,id,accepted,word:label,parts:[],key,title:venice?rooms[room].name:names[room]})
   }
  }
 }
 return rows
}
