import {square} from './town-world.js'
import {at,sites,furniture,floor,supportsPlacement,ferryBerths} from './town-geometry.js'
export {at,xy,sites,furniture,floor,siteAt} from './town-geometry.js'
export const distance=(a,b)=>Math.abs(a%15-b%15)+Math.abs(Math.floor(a/15)-Math.floor(b/15))
export const names={allotment:'Station Allotment',rocks:'Gull Rock',coast:'Lighthouse Pier',diner:'Buffet Car',freight:'Freight Yard',boulevard:'Honeymoon Row',venice:'Hotel Venice',veniceEast:'The Original Hotel Venice',museum:'Museum of the Delay',bakery:'Bun & Daughters',square:'Marigold Square',inn:'The Woodland Inn',mill:'The Old Mill',orchard:'Bumble Orchard',quay:'Herring Quay',island:'Bellflower Isle',darkroom:'Darkroom',station:'Silver Junction',works:'Engine Shed',cinema:'Lantern Car'}
export const townSources={
 inn:{[furniture.inn.teaTable]:'TEACUP',[furniture.inn.shelf]:'PAN'},
 square:{[at(4,6)]:'FLOWERBED',[sites.square.spring]:'WATER'},
 orchard:{[at(6,5)]:'BUTTERFLY',[sites.orchard.hive]:'HONEYCOMB',[at(11,7)]:'ROCK'},
 mill:{[at(3,5)]:'WHEELBARROW'},
 bakery:{[sites.bakery.counter]:'BOWL'},
 quay:{[furniture.quay.woodshed]:'WOOD',[furniture.quay.celebration]:'FIRECRACKER'},island:{},darkroom:{}
}
export const railwaySources={
 station:{},
 allotment:{[sites.allotment.aubergines]:'EGGPLANTS',[sites.allotment.onions]:'SPRING ONION'},
 boulevard:{},museum:{},
 freight:{},
 venice:{[sites.venice.barTop]:'OLIVE',[sites.venice.valet]:'TROUSER PRESS'},
 veniceEast:{[sites.veniceEast.drinks]:'WINEGLASS',[sites.veniceEast.ned]:'CLOAK'},
 diner:{[sites.diner.supper]:'PLATE'},
 works:{},rocks:{},coast:{},
 cinema:{[sites.cinema.projector]:'SLIDE'}
}
export const sources={...townSources,...railwaySources}
export const gates={N:at(7,0),E:at(14,5),S:at(7,9),W:at(0,5)}
export const links={
 boulevard:{N:'station',W:'venice',E:'veniceEast',S:'museum'},
 venice:{E:'boulevard'},veniceEast:{W:'boulevard'},museum:{N:'boulevard'},
 station:{W:'allotment',E:'works',S:'boulevard'},allotment:{E:'station'},works:{W:'station',E:'cinema',S:'freight'},freight:{N:'works',W:'freight',E:'freight'},cinema:{W:'works'},diner:{},
 inn:{N:'orchard',E:'square'},square:{W:'inn',N:'mill',E:'bakery'},bakery:{W:'square',N:'quay'},
 orchard:{S:'inn',E:'mill'},mill:{W:'orchard',E:'quay',S:'square'},quay:{W:'mill',S:'bakery',E:'island'},island:{W:'quay'}
}
const opposite={N:'S',S:'N',W:'E',E:'W'}
export const entries={N:at(7,2),S:at(7,8),W:at(1,5),E:at(13,5)}
const crossings={quay:{E:{fixture:'boat',approach:at(ferryBerths.quay.approach,5)}},island:{W:{fixture:'boat',approach:at(ferryBerths.island.approach,5)}}}
const entry=(room,d)=>crossings[room]?.[d]?.approach??entries[d]
// Interiors have a return threshold but no compass position on the town atlas.
export const interiors={
 diner:{room:'works',fixture:'cab',outside:at(1,5),inside:at(1,5),return:'W'},
 darkroom:{room:'square',fixture:'studio',outside:at(11,5),inside:at(7,8),return:'S'}
}
export const stationEntry=at(7,7)
export function exits(room){
 const edges=Object.entries(links[room]??{}).map(([d,to])=>{
  const fixture=crossings[room]?.[d]?.fixture
  const n=fixture?sites[room][fixture]:gates[d]
  return {d,to,fixture,n,approach:entry(room,d),spawn:entry(to,opposite[d])}
 })
 for(const [inside,entry] of Object.entries(interiors)){
  const {fixture,room:outside}=entry
  if(room===outside)edges.push({interior:true,d:fixture,fixture,n:sites[room][fixture],approach:entry.outside,to:inside,spawn:entry.inside})
  if(room===inside)edges.push({d:entry.return,n:gates[entry.return],approach:entry.inside,to:outside,spawn:entry.outside,door:fixture})
 }
 return edges
}
// A path includes its last walkable tile and the opening beyond it.
// The ferry has its own boarding, crew and cargo interactions.
export function passageAt(room,n){
 return exits(room).find(e=>!e.fixture&&distance(e.n,n)+distance(n,e.approach)===distance(e.n,e.approach))
}
export function obstructed(world,room,n){
 const item=world?.at(square(room,n))
 return !!item&&world.catalog.has(item.word,'obstacle')
}
export const walkable=(world,room,n)=>floor(room,n)&&!obstructed(world,room,n)
export function route(room,start,to,reach=0,world){
 return findPath(start,n=>distance(n,to)<=reach,n=>walkable(world,room,n))
}
export function findPath(start,reached,allowed){
 const seen=new Set([start]),paths=[[start]]
 for(const p of paths){
  const n=p.at(-1)
  if(reached(n))return p.slice(1)
  for(const a of [n-15,n+1,n+15,n-1]){
   if(seen.has(a)||!allowed(a))continue
   seen.add(a);paths.push([...p,a])
  }
 }
 return null
}
export function canPlace(room,n){
 return supportsPlacement(room,n)&&!exits(room).some(e=>e.approach===n)
}

export function nearbyTarget(pos,eligible,preferred){
 const nearby=[pos,pos-15,pos+1,pos+15,pos-1]
 if(nearby.includes(preferred))nearby.unshift(...nearby.splice(nearby.indexOf(preferred),1))
 return nearby.find(n=>n>=0&&n<150&&distance(pos,n)<=1&&eligible(n))
}
