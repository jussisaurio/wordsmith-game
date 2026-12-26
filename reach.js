import {contains,splits,join} from './engine.js'

export const rooms={
 'Courier depot':['HANDLEBAR','DOORBELL','SCARECROW','HANDRAIL','CAR WHEEL'],
 'Mill town':['WINDMILL','BREAKWATER','SAWHORSE','FISHPOND','FLYWHEEL'],
 'Rail yard':['CLOCKWORK','FIRE ALARM','SIGNAL BOX','WATER TOWER','HANDCAR'],
 'Theatre':['STAGECOACH','HANDBILL','PLAYHOUSE','SPOTLIGHT','BACKDROP'],
 'Kitchen':['CHEESECAKE','SAUCEPAN','EGGCUP','BUTTER KNIFE','BREADBOX'],
 'Boarding house':['BEDSPRING','KEYBOARD','PADLOCK','CARD GAME','HEADBOARD'],
 'Conservatory':['FLOWERBED','GREENHOUSE','WATERWHEEL','LIGHTBULB','SUNFLOWER'],
 'Music school':['SHARP','CARDBOARD','BLUEBIRD','HEADSTONE','KEYBOARD'],
 'Cave sample':['EARTHWORM','BLOWHOLE','MATCHBOX','TORCHLIGHT','SNOWBALL']
}
export const examples={
 'Courier depot':['DOORHANDLE','BARBELL'],
 'Mill town':['WINDBREAK','WATERWHEEL','MILLPOND','SAWFISH','HORSEFLY'],
 'Rail yard':['ALARM CLOCK','FIREWORK'],
 'Theatre':['STAGEHAND','PLAYBILL','COACH HOUSE'],
 'Kitchen':['PANCAKE','CHEESE SAUCE'],
 'Boarding house':['KEYCARD','BOARD GAME'],
 'Conservatory':['GREEN LIGHT','WATER BED'],
 'Music school':['HARP','BLUES','TONE'],
 'Cave sample':['BLOWTORCH','EARTHBALL']
}
const normalize=w=>w.trim().replace(/\s+/g,' ').toUpperCase()
const key=tiles=>tiles.join('|')
// Breadth first over inventories. Equal spellings are interchangeable, but
// simultaneous copies are never merged. Keep one cheapest proof per outcome.
export function explore(inputs,{limit=12000,depth=16}={}){
 const start=inputs.map(normalize).sort()
 if(!start.length||start.length>8)throw Error('Use 1 to 8 source tiles.')
 const invalid=start.filter(w=>!contains(w))
 if(invalid.length)throw Error('Outside the dictionary — '+invalid.join(', '))
 const queue=[{tiles:start,depth:0}],seen=new Set([key(start)])
 const found=new Map(),parts=new Map(),joins=new Map()
 let capped=false,frontier=false
 const splitOnly=new Set(start)
 for(const w of splitOnly){
  parts.set(w,splits(w))
  for(const p of parts.get(w).flat())splitOnly.add(p)
 }
 for(const node of queue){
  const {tiles}=node
  for(const w of tiles)if(!found.has(w))found.set(w,node)
  if(capped)continue
  function visit(remove,add,move){
   if(capped)return
   const next=tiles.filter((_,i)=>!remove.includes(i)).concat(add).sort()
   const id=key(next)
   if(seen.has(id))return
   if(node.depth>=depth){frontier=true;return}
   if(queue.length>=limit){capped=true;return}
   seen.add(id)
   queue.push({tiles:next,parent:node,move,depth:node.depth+1})
  }
  for(const [i,a] of tiles.entries()){
   if(i&&tiles[i-1]===a)continue
   if(!parts.has(a))parts.set(a,splits(a))
   for(const pair of parts.get(a))visit([i],pair,{from:[a],to:pair})
   for(const [j,b] of tiles.entries()){
    if(i===j||j&&tiles[j-1]===b&&j-1!==i)continue
    const id=a+'|'+b
    if(!joins.has(id))joins.set(id,join(a,b))
    const result=joins.get(id)
    if(result)visit([i,j],[result],{from:[a,b],to:[result]})
   }
  }
 }
 const novel=[...found.keys()].filter(w=>!splitOnly.has(w))
 const crafted=novel.filter(w=>found.get(w).move.to.length===1)
 const fragments=novel.filter(w=>found.get(w).move.to.length===2)
 function hasAll(tiles,targets){
  const pool=tiles.slice()
  for(const w of targets){
   const i=pool.indexOf(w)
   if(i<0)return false
   pool.splice(i,1)
  }
  return true
 }
 function proof(word){
  const targets=(Array.isArray(word)?word:[word]).map(normalize)
  if(!targets.length)return null
  let node=targets.length===1?found.get(targets[0]):queue.find(n=>hasAll(n.tiles,targets))
  if(!node)return null
  const path=[]
  for(;node.parent;node=node.parent)path.unshift({...node.move,tiles:node.tiles})
  return path
 }
 return {start,crafted,fragments,found,proof,states:queue.length,capped,frontier}
}
