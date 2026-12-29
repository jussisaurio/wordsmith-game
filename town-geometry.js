// Logical tiles determine walking and reach. Artwork may extend above or
// beside its base, so paint and pointer picking use the same anchored shapes.
export const at=(x,y)=>x+15*y,xy=n=>[n%15,Math.floor(n/15)]
export const center=n=>xy(n).map(v=>v*32+16)
const spot=(x,y,options={})=>({n:at(x,y),...options})
const actor=(x,y,offset)=>spot(x,y,{actor:true,offset,boxes:[[-20,-28,20,15]]})
const seat=(x,y)=>({...actor(x,y),seat:true})
const surface=(x,y,options)=>spot(x,y,{surface:true,...options})
// Tile rectangles include both corners. Pixel boxes are offsets from the
// drawing anchor and exclude the right and bottom edges.
function* cells([x,y,right=x,bottom=y]){
 for(let j=y;j<=bottom;j++)for(let i=x;i<=right;i++)yield at(i,j)
}
const standard=[[1,2,13,8]]
export const ferryBerths={
 quay:{left:352,column:12,approach:11},island:{left:0,column:2,approach:3}
}
function deck({left,column}){
 const dx=left+48-center(at(column,0))[0]
 return {
  skipper:actor(column,3,[dx,0]),
  mate:actor(column,6,[dx,0]),
  freight:spot(column,4,{offset:[dx+46,-4],boxes:[[-21,-42,21,16]],mobile:true}),
  boat:spot(column,5,{walkable:true,offset:[dx+16,0],boxes:[[-64,-135,64,90]]})
 }
}
const layouts={
 inn:{
  sites:{
   bed:spot(10,2,{boxes:[[-28,-44,28,16]]}),keeper:actor(4,4)
  },
  walls:[[2,2]],
  furniture:{shelf:surface(3,2),teaTable:surface(3,4,{raise:8})}
 },
 orchard:{
  sites:{hive:spot(3,3,{footprint:[3,2,3,3]}),gardener:actor(9,4)}
 },
 square:{
  sites:{studio:spot(11,4,{footprint:[10,2,12,4],boxes:[[-43,-95,44,12]]}),spring:spot(7,5,{footprint:[6,4,8,5]})}
 },
 bakery:{
  sites:{
   oven:spot(11,2,{footprint:[10,2,12,2],boxes:[[-48,-80,48,16]]}),
   baker:actor(6,3),dish:surface(3,3),counter:surface(4,3),output:spot(9,3,{raise:8})
  },
  furniture:{worktop:surface(5,3)}
 },
 mill:{
  sites:{
   axle:spot(5,2,{footprint:[3,2,8,2],boxes:[[-28,-45,29,18],[52,-71,104,0]]}),
   chute:spot(9,2,{footprint:[9,2,10,2],boxes:[[-20,-45,22,18]]}),
   miller:actor(8,4)
  }
 },
 quay:{
  ground:[[1,2,9,8],[10,4,10,5]],
  sites:{...deck(ferryBerths.quay),advert:spot(2,1,{offset:[0,-16],boxes:[[-21,-27,21,27]]})},
  furniture:{celebration:surface(8,3,{raise:8,boxes:[[-22,-42,22,14]]}),woodshed:surface(4,3,{boxes:[[-21,-29,21,14]]})}
 },
 island:{
  ground:[[4,2,13,8]],
  sites:{...deck(ferryBerths.island),pip:actor(7,3),groom:actor(8,4),table:spot(7,6,{raise:8})},
  walls:[[6,3],[8,3]]
 },
 darkroom:{
  ground:[[1,4,13,8]],
  sites:{
   lightTable:spot(7,3,{offset:[0,-8],boxes:[[-26,-24,26,21]]}),
   millerPrint:spot(5,3,{offset:[0,-16],boxes:[[-32,-40,32,36]]}),
   gardenerPrint:spot(9,3,{offset:[0,-16],boxes:[[-32,-40,32,36]]})
  }
 },
 boulevard:{
  ground:[[1,3,13,8],[7,2]],
  sites:{}
 },
 venice:{
  ground:[[1,4,13,8]],walls:[[4,4,4,5]],
  sites:{
   cocktail:surface(5,3,{offset:[0,-10]}),barTop:surface(8,3,{offset:[0,-20]}),
   valet:spot(2,3,{offset:[0,-19],boxes:[[-20,-21,21,21]],integrated:true}),
   gramophone:spot(10,3,{offset:[0,-22],boxes:[[-17,-19,17,19]]}),
   mike:{...actor(11,3,[4,-26]),clipBottom:93},
   nellPhoto:spot(6,3,{offset:[8,-66],boxes:[[-52,-32,52,34]]}),nell:actor(7,4)}
 },
 veniceEast:{
  ground:[[1,4,13,8]],
  sites:{bartender:{...actor(4,6,[0,-14]),footprint:[4,5,4,6],boxes:[[-16,-25,16,10]]},
   drinks:surface(4,7,{raise:19,boxes:[[-19,-35,20,16]]}),
   coatHook:spot(1,3,{offset:[0,-38],boxes:[[-18,-35,19,51]]}),nedPhoto:spot(9,3,{offset:[48,-66],boxes:[[-52,-32,52,34]]}),ned:{...actor(10,4),integrated:true},bedside:surface(5,3,{offset:[0,-8]})}
 },
 museum:{
  ground:[[1,4,13,8],[7,2,7,3]],
  sites:{
   model:spot(4,6,{footprint:[1,5,6,6],offset:[-16,-12],boxes:[[-86,-36,76,32]]}),
   cutaway:spot(12,6,{footprint:[10,5,13,6],offset:[-7,-11],boxes:[[-53,-32,55,29]]}),
   posters:spot(11,3,{offset:[-3,-48],boxes:[[-80,-50,81,56]]}),
   graves:actor(9,5),portrait:spot(4,3,{offset:[-20,-42],boxes:[[-84,-62,84,54]]})}
 },
 allotment:{
  ground:[[1,4,13,8]],
  sites:{
   grower:actor(7,4),
   pumpkin:spot(10,3,{boxes:[[-29,-56,30,13]]}),
   tomato:spot(4,3,{boxes:[[-29,-24,30,13]]}),
   aubergines:surface(3,6,{raise:7}),onions:surface(11,6,{raise:7})
  }
 },
 freight:{
  ground:[[1,4,13,8],[7,2,7,3]],
  sites:{
   points:spot(3,3,{offset:[0,-12],boxes:[[-22,-24,23,24]]}),
   crate:surface(11,3,{offset:[0,-8]}),
   tess:actor(4,6),kit:seat(5,6)
  }
 },
 rocks:{
  ground:[[1,5,13,8]],
  sites:{porter:actor(2,5),groom:actor(9,5),gull:spot(10,4,{integrated:true,boxes:[[-20,-30,20,16]]})}
 },
 coast:{
  ground:[[1,5,13,8]],
  sites:{
   porter:actor(2,5),
   crank:spot(5,4,{boxes:[[-18,-22,18,16]]}),
   shutter:spot(10,4,{boxes:[[-28,-38,16,16]]}),
   back:spot(11,4,{boxes:[[-16,-22,18,16]],integrated:true})
  }
 },
 works:{
  ground:[[1,5,13,8]],
  sites:{
   porter:actor(4,5),
   cab:spot(1,4,{offset:[4,-52],boxes:[[-26,-63,38,36],[-20,36,13,68]]})
  }
 },
 diner:{
  ground:[[1,4,13,8]],
  sites:{chef:actor(3,4),supper:surface(11,3,{offset:[0,-8]}),
   board:surface(7,3,{offset:[0,-8]}),setting:surface(5,3,{offset:[0,-8]})}
 },
 cinema:{
  ground:[[1,5,13,8]],
  sites:{
   projectionist:actor(9,6),
   projector:spot(7,6,{offset:[26,-24],footprint:[6,5,8,6],boxes:[[-74,-33,22,40],[-146,-169,94,-43]]})
  }
 },
 station:{
  ground:[[1,4,13,8]],
  walls:[[2,8,3,8]],
  sites:{
   kit:seat(3,4),groom:actor(5,4),mate:actor(9,4),
   regulator:spot(11,4,{offset:[0,-45],boxes:[[-34,-93,35,43]],integrated:true}),
  }
 }
}

function compile({ground=standard,sites,furniture={},walls=[]},room){
 const walk=new Set(ground.flatMap(rect=>[...cells(rect)]))
 const place=new Set(walk)
 const deck=ferryBerths[room]
 if(deck)for(let y=3;y<=6;y++)walk.add(at(deck.approach,y))
 const footprint=new Map(),origins=new Map()
 for(const n of walls.flatMap(rect=>[...cells(rect)])){walk.delete(n);place.delete(n)}
 const entries=Object.entries(sites).map(([id,shape])=>({id,...shape})).concat(Object.values(furniture))
 for(const shape of entries){
  origins.set(shape.n,shape)
  for(const n of shape.footprint?cells(shape.footprint):[shape.n]){
   if(footprint.has(n))throw Error('Overlapping scenery at '+n)
   footprint.set(n,shape.n)
   if(shape.walkable)walk.add(n)
   else walk.delete(n)
   place.delete(n)
  }
  if(shape.surface)place.add(shape.n)
 }
 return {walk,place,origins,footprint,entries}
}
const byRoom=fn=>Object.fromEntries(Object.entries(layouts).map(([room,spec])=>[room,fn(spec,room)]))
const addresses=shapes=>Object.fromEntries(Object.entries(shapes||{}).map(([name,s])=>[name,s.n]))
export const sites=byRoom(spec=>addresses(spec.sites))
export const furniture=byRoom(spec=>addresses(spec.furniture))
const geometry=byRoom(compile)
export const floor=(room,n)=>geometry[room].walk.has(n)
export const supportsPlacement=(room,n)=>geometry[room].place.has(n)
export const shapeAt=(room,n)=>geometry[room].origins.get(n)
export const siteAt=(room,n)=>shapeAt(room,n)?.id
export function anchor(room,n){
 const offset=shapeAt(room,n)?.offset
 return offset?center(n).map((value,i)=>value+offset[i]):center(n)
}
function withinFloor(room,n,x,y){
 if(!floor(room,n))return false
 const [a,b]=center(n)
 return Math.abs(x-a)<8&&Math.abs(y-b)<8
}
export function sceneryHit(room,x,y,isActive){
 const raw=at(Math.floor(x/32),Math.floor(y/32))
 const {entries,footprint}=geometry[room]
 // A sailor's visible body owns its pixels in front of the ferry deck.
 // Leave the central part of each walkable tile available for navigation.
 if(withinFloor(room,raw,x,y))return raw
 for(const {n,boxes,actor} of entries){
  if(!boxes||actor&&!isActive(n))continue
  const [a,b]=anchor(room,n)
  if(boxes.some(([l,t,r,d])=>x>=a+l&&x<a+r&&y>=b+t&&y<b+d))return n
 }
 // A wall-mounted prop's approach tile is only for reach. A missed
 // silhouette must not turn the furniture underneath into a second target.
 const shape=shapeAt(room,raw)
 if(shape?.offset&&shape.boxes&&!floor(room,raw)&&!shape.surface)return -1
 return footprint.get(raw)??raw
}
