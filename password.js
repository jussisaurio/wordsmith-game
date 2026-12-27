import {start} from './town-engine.js'
import {contains,join} from './engine.js'
import {shapeAt,sites} from './town-geometry.js'
import {floor,walkable,distance,passageAt,canPlace} from './town-map.js'
import {commute} from './town-rules.js'
import {pack,towing,square,slot} from './town-world.js'
// Published compression dictionaries. Their order belongs to the format.
// New content uses literal identifiers and words without editing these lists.
const legacySeed=1847160469
const rooms=["inn","square","orchard","mill","bakery","quay","island","darkroom","station","boulevard","museum","freight","venice","veniceEast","diner","works","rocks","coast","cinema"]
const baseline=["PAN","TEACUP","WATER","FLOWERBED","HONEYCOMB","BUTTERFLY","ROCK","WHEELBARROW","BOWL","WOOD","FIRECRACKER","PLANTS","TROUSER PRESS","WINEGLASS","OLIVE","CLOAK","SPRING ONION","PLATE","SLIDE"]
const words=[
 "BAR","BAR FLY","BARBED","BARROW","BATTER","BED","BEDPAN","BEDROCK",
 "BOWL","BUTTER","BUTTER CRACKER","BUTTER TEA","BUTTERCUP","BUTTERFLOWER","BUTTERFLY","BUTTERFLY FLOWER",
 "CAKE","CAKE BAR","CAKE PAN","COMB","CRACKER","CUP","CUPCAKE","CUPFLOWER",
 "FIRE","FIRE BOWL","FIRE PAN","FIRE-WHEEL","FIRECRACKER","FIRECRACKER FLOWER","FIREFLY","FIREWATER",
 "FIREWOOD","FLOUR","FLOWER","FLOWER TEA","FLOWER WATER","FLOWERBED","FLY","FLYROCK",
 "FLYWHEEL","HONEY","HONEY BUTTER","HONEY BUTTER CRACKER","HONEY CAKE","HONEY CRACKER","HONEY TEA","HONEY WATER",
 "HONEYCOMB","HONEYCOMB CAKE","HONEYFLOWER","PAN","PANCAKE","ROCK","ROCK CAKE","ROCK FLOUR",
 "ROCK TEA","ROW","TEA","TEA BAR","TEA BOWL","TEA CRACKER","TEA FLOWER","TEACAKE",
 "TEACUP","WATER","WATER BAR","WATER BED","WATER BOWL","WATER BUTTERCUP","WATER CRACKER","WATERWHEEL",
 "WHEEL","WHEELBARROW","WOOD","WOOD FIRE","WOOD FLOUR","WOODCRACKER","CLOCK","CLOAK",
 "PLANTS","PANTS","SPRING ONION","SPRING","ONION","CLOCK SPRING","WINEGLASS","PLATE",
 "GLASS PLATE","SLIDE","ROSE","DYE","ROSE WINE","ROSE OIL","GLASS","WINE",
 "PLATE GLASS","TROUSER PRESS","TROUSER","PRESS","OLIVE","OLIVE OIL","OIL","WINEPRESS",
 "NOTE",
]
const subjects=[undefined,'monochrome','lighthouse','rocks','ship']
const ports=['grain','fuel','ignition','service']
const rides=['station','sea','rocks']
// W1 indices belong to the file format. New identifiers use the literal
// encoding below, so cast and scenery edits cannot renumber old saves.
const names=`bed keeper hive gardener studio spring oven baker dish counter output
axle chute miller skipper mate freight boat advert pip groom table lightTable
millerPrint gardenerPrint kit vera cocktail barTop valet gramophone mike nellPhoto
nell coatHook nedPhoto ned bedside model cutaway posters graves portrait points
crate tess porter gull crank shutter back cab chef supper board setting
projectionist projector master regulator first again ready sea idle waiting reception`.split(/\s+/)
const version='W3.'
const maxLength=65536
function check(ok){
 if(!ok)throw Error('Invalid password')
}
function crc(bytes,seed=0xffffffff){
 let n=seed
 for(const byte of bytes){
  n^=byte
  for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)
 }
 return n>>>0
}
const formatSeed=prefix=>crc(new TextEncoder().encode(prefix))

// Each field has one layout shared by the reader and writer. The reader
// constructs only these fields, never assigning arbitrary keys to game state.
function byte(io,value){
 if(io.writing)io.bytes.push(value)
 else check(io.offset<io.bytes.length)
 return io.bytes[io.offset++]
}
function uint(io,value){
 if(io.writing){
  check(Number.isSafeInteger(value)&&value>=0&&value<=0xffffffff)
  const n=value
  while(value>=128){byte(io,128|(value&127));value>>>=7}
  byte(io,value);return n
 }
 let n=0
 for(let mul=1;mul<=2**28;mul*=128){
  const b=byte(io)
  n+=mul*(b&127)
  if(b<128){check(n<=0xffffffff);return n}
 }
 check(false)
}
const bounded=max=>(io,value)=>{
 const n=uint(io,value)
 check(n<=max)
 return n
}
const table=values=>(io,value)=>values[bounded(values.length-1)(io,values.indexOf(value))]
const bool=table([false,true]),tile=bounded(149)
function room(io,value){
 const index=bounded(rooms.length)(io,rooms.includes(value)?rooms.indexOf(value):rooms.length)
 const name=rooms[index]??identifier(io,value)
 check(Object.hasOwn(io.state.layout,name))
 return name
}
const real=max=>(io,value)=>{
 if(bool(io,value===1))return 1
 const data=new DataView(new ArrayBuffer(8))
 if(io.writing)data.setFloat64(0,value)
 for(let i=0;i<8;i++)data.setUint8(i,byte(io,data.getUint8(i)))
 const n=data.getFloat64(0)
 check(n>=0&&n<=max)
 return n
}
const list=(field,max=4096)=>(io,values)=>{
 const length=bounded(max)(io,values?.length)
 return Array.from({length},(_,i)=>field(io,values?.[i]))
}
const set=field=>(io,value)=>new Set(list(field)(io,value&&[...value]))
const map=(key,field)=>(io,value)=>Object.fromEntries(list((io,entry)=>[
 key(io,entry?.[0]),field(io,entry?.[1])
])(io,value&&Object.entries(value)))
const nullable=field=>(io,value)=>bool(io,value===null)?null:field(io,value)
function record(fields,sparse=false){
 const keys=Object.keys(fields)
 return (io,value)=>{
  const mask=sparse?bounded(2**keys.length-1)(io,keys.reduce((bits,k,i)=>value?.[k]===undefined?bits:bits|1<<i,0)):-1
  const out={}
  keys.forEach((k,i)=>{if(mask&1<<i)out[k]=fields[k](io,value?.[k])})
  return out
 }
}
function identifier(io,value){
 const index=bounded(names.length)(io,names.indexOf(value)+1)
 if(index)return names[index-1]
 const text=String.fromCharCode(...list(byte,64)(io,value&&Array.from(value,c=>c.charCodeAt(0))))
 check(/^[A-Za-z][A-Za-z0-9_]*$/.test(text)&&!(text in Object.prototype))
 return text
}
// The journal is only a compression table. Other valid words are literal.
function word(io,value){
 const index=bounded(words.length)(io,words.indexOf(value)+1)
 if(index)return words[index-1]
 const text=String.fromCharCode(...list(byte,128)(io,value&&Array.from(value,c=>c.charCodeAt(0))))
 check(/^[A-Z]+(?:[ -][A-Z]+)*$/.test(text)&&contains(text))
 return text
}
function address(io,value,drop=false){
 const [,r,n,port]=value?.split(':')??[]
 const kind=table([pack,towing,'inside','tile',...ports,'luggage'])(io,
  port?.startsWith('luggage-')?'luggage':port??value?.split(':')[0])
 if(kind===pack||kind===towing)return kind
 if(kind==='inside')return 'inside:'+uint(io,Number(r))
 const place=room(io,r)
 let cell
 if(!io.legacy&&bool(io,io.state.bindings.has(square(r,n)))){
  const key=identifier(io,io.state.bindings.get(square(r,n))?.id)
  cell=io.state.sites[place]?.[key]
  check(Number.isInteger(cell))
 }else{
  cell=tile(io,Number(n))
  // W1 also stored installed parts as coordinates. Only move those
  // coordinates for a new obstruction or a collision with fresh stock.
  if(drop&&!io.writing&&kind==='tile'&&Object.hasOwn(sites,place)){
   const shape=shapeAt(place,cell)
   const blocked=!canPlace(place,cell)&&(!io.legacy||shape?.seat||!shape||!names.includes(shape.id))
   io.drops.set(square(place,cell),blocked)
  }
 }
 if(kind==='tile')return square(place,cell)
 const name=kind==='luggage'?'luggage-'+uint(io,Number(port?.slice(8))):kind
 return slot(place,cell,name)
}
function parts(io,value,parent,depth=0){
 if(!bool(io,!!value))return
 check(depth<32)
 const pair=[0,1].map(i=>{
  const name=word(io,value?.[i].word)
  const subject=io.current&&name==='SLIDE'?table(subjects)(io,value?.[i].subject):undefined
  return Object.freeze({word:name,parts:parts(io,value?.[i].parts,name,depth+1),...(subject&&{subject})})
 })
 check(join(pair[0].word,pair[1].word)===parent)
 return Object.freeze(pair)
}
function item(io,value,original){
 const id=original?.id??uint(io,value?.id)
 const name=original?.word??word(io,value?.word),at=address(io,value?.at,true)
 const subject=name==='SLIDE'?table(subjects)(io,value?.subject):undefined
 const inputs=original?undefined:parts(io,value?.parts,name)
 return {id,word:name,at,...(subject&&{subject}),...(inputs&&{parts:inputs})}
}
// A source is identified by its spelling, independent of room and tile.
// The original roster costs one bit of information. Later builds include
// their own roster so even an unchanged container can be referenced by ID.
function roster(io,initial){
 const same=initial.length===baseline.length&&initial.every((it,i)=>it.word===baseline[i])
 const saved=io.legacy||bool(io,same)?baseline:list(word)(io,initial.map(it=>it.word))
 return saved.map((word,i)=>({word,id:i+1}))
}
function ownership(io,world){
 const saved=roster(io,world.initial)
 const stock=io.writing?world.initial:saved
 const {items,next,created,collected}=world.snapshot()
 const changes=stock.filter(it=>{
  const current=world.byId(it.id)
  return !current||current.at!==it.at||current.subject!==it.subject
 })
 const initial=stock.slice()
 list((io,original)=>{
  // Even codes are removed stock, odd codes are transfers or new exposures.
  const code=bounded(stock.length*2+1)(io,original?.id*2+Number(!!world.byId(original?.id)))
  const id=code>>1
  check(id>0&&initial[id-1]===stock[id-1])
  initial[id-1]=code&1?item(io,world.byId(id),stock[id-1]):null
 },stock.length)(io,changes)
 const added=list(item)(io,items.filter(it=>it.id>stock.length))
 const restored={next:uint(io,next),created:list(word)(io,created),collected:list(word)(io,collected)}
 if(io.writing)return
 check(restored.next>stock.length&&added.every(it=>it.id>stock.length))
 restoreStock(world,stock,initial,added,restored,io.drops)
}
// Apply only the player's edits over the current layout. New sources
// appear, untouched sources move with the level, and spent ones stay spent.
function restoreStock(world,stock,changes,added,restored,drops){
 const current=world.initial.slice(),retained=[]
 const available=new Map()
 for(const it of current){
  if(!available.has(it.word))available.set(it.word,[])
  available.get(it.word).push(it.id)
 }
 const ids=new Map()
 let next=current.length+1
 for(const old of stock){
  const id=available.get(old.word)?.shift(),change=changes[old.id-1]
  if(id){
   ids.set(old.id,id)
   if(change!==old)current[id-1]=change
  }else if(change&&change!==old){
   // A retired pickup that was already carried is still owned.
   ids.set(old.id,next++)
   retained.push(change)
  }
 }
 // A previous release supplied PLANTS directly. If already taken or
 // spent, only the new half of EGGPLANTS is still available to harvest.
 const extras=[]
 for(const [prior,replacement,remainder] of [['PLANTS','EGGPLANTS','EGG']]){
  const source=stock.find(it=>it.word===prior)
  const crop=current.find(it=>it?.word===replacement)
  if(source&&changes[source.id-1]!==source&&crop&&!stock.some(it=>it.word===replacement)){
   current[crop.id-1]=null
   extras.push({id:next++,word:remainder,at:crop.at})
  }
 }
 const offset=next-stock.length-1
 function remap(id){
  const mapped=id>stock.length?id+offset:ids.get(id)
  check(mapped>0)
  return mapped
 }
 function migrate(it){
  const id=remap(it.id)
  const at=it.at.replace(/^inside:(\d+)$/,(_,n)=>'inside:'+remap(+n))
   .replace(/:luggage-(\d+)$/,(_,n)=>':luggage-'+remap(+n))
  return {...it,id,at}
 }
 const items=current.flatMap((it,i)=>!it?[]:[it===world.initial[i]?it:migrate(it)])
 items.push(...extras,...retained.map(migrate),...added.map(migrate))
 if(drops.size){
  const fresh=new Set([...world.initial,...extras])
  const stockTiles=new Set(items.filter(it=>fresh.has(it)).map(it=>it.at))
  const occupied=new Set(items.map(it=>it.at))
  for(const it of items){
   if(!drops.has(it.at)||fresh.has(it))continue
   if(!drops.get(it.at)&&!stockTiles.has(it.at))continue
   const [,room,n]=it.at.split(':')
   const dest=nearbyFloor(room,Number(n),cell=>canPlace(room,cell)&&!occupied.has(square(room,cell)))
   it.at=square(room,dest)
   occupied.add(it.at)
  }
 }
 world.restore({...restored,next:restored.next+offset,items})
}
const place=record({room,pos:tile})
const stride=record({room,from:tile,to:tile})
const sniff={source:tile,elapsed:real(1e6),delay:real(60)}
const cursor=record({topic:identifier,index:uint,voice:identifier,trip:uint,ready:bool,evidence:bool},true)
const story=record({
 awake:bool,ending:word,conversations:map(identifier,cursor),mown:map(room,set(tile)),
 sniff:nullable(record(sniff)),journey:nullable(record({...sniff,strides:nullable(list(stride))})),
 record:nullable(record({pair:list(word,2),side:bounded(1),time:real(2)})),
 transcriptions:map(word,uint),extractions:map(word,uint),tints:uint,beam:bounded(1),
 trips:uint,departed:bool,lastRide:table(rides),visitedStops:set(table(rides)),returnStop:place,meals:map(word,uint)
},true)
const mill=record({angle:real(7),shaft:real(7),speed:real(10),progress:real(1),rotor:word,attempted:bool,latched:bool,tension:real(1)},true)
const oven=record({baking:real(1),bakeSource:tile,baked:bool},true)
const fixture=record({drawn:uint,engaged:bool},true)
// W1 and W2 held one anonymous mill and oven. W3 keys active machines
// by their working fixture so adding or reordering machines is harmless.
function machinery(io,{mills,kitchens,millIndex,kitchenIndex}){
 if(!io.current){
  const motion=mill(io),baking=oven(io)
  if(Object.keys(motion).length)Object.assign(mills[0].mill,motion)
  if(Object.keys(baking).length)Object.assign(kitchens[0],baking)
  return
 }
 function machines(instances,index,key,field,snapshot){
  const entries=[]
  if(io.writing)for(const instance of instances){
   const active=Object.entries(snapshot(instance)).filter(([k,v])=>k==='bakeSource'?v!=null:v)
   if(active.length)entries.push([instance[key],Object.fromEntries(active)])
  }
  const saved=map(address,field)(io,Object.fromEntries(entries))
  if(io.writing)return
  for(const [at,values] of Object.entries(saved)){
   const machine=index.get(at)
   check(machine?.[key]===at)
   Object.assign(machine.mill??machine,values)
  }
 }
 machines(mills,millIndex,'input',mill,m=>m.mill)
 machines(kitchens,kitchenIndex,'work',oven,({baking,bakeSource,baked})=>({baking,bakeSource,baked}))
}
// A new actor or prop can occupy a previously valid standing position.
// Recover locally, never move the player across the map or onto an exit.
function restorePosition(s,location){
 const {room,pos}=location
 if(floor(room,pos))return
 check(pos%15>0&&pos%15<14&&pos>=15&&pos<135)
 location.pos=nearbyFloor(room,pos,n=>walkable(s.world,room,n))
}
function nearbyFloor(room,pos,available){
 const nearby=[-15,1,15,-1,-30,-14,16,30,14,-16,2,-2].map(d=>pos+d)
 const target=nearby.find(n=>n>=0&&n<150&&distance(pos,n)<=2&&floor(room,n)&&!passageAt(room,n)&&available(n))
 check(target!==undefined)
 return target
}
function state(io,s){
 const location=place(io,s)
 const flags=story(io,{...s,awake:s.awake||undefined,ending:s.ending??undefined,
  conversations:Object.keys(s.conversations).length?s.conversations:undefined,
  mown:Object.keys(s.mown).length?s.mown:undefined})
 machinery(io,s.production)
 const fixtures=map(address,fixture)(io,Object.fromEntries([...s.bindings].filter(([,b])=>b.drawn||b.engaged!=null)))
 ownership(io,s.world)
 if(io.writing)return
 restorePosition(s,location)
 if(flags.returnStop)restorePosition(s,flags.returnStop)
 if(flags.journey){
  const {delay,elapsed,strides}=flags.journey
  check(!flags.sniff&&delay===commute.sniff)
  if(strides)check(strides.length&&strides.every(step=>commute.rooms.includes(step.room))&&
   elapsed<delay+commute.rise+strides.length*commute.stride)
  else check(elapsed===0)
 }
 if(flags.sniff)check(flags.sniff.elapsed<flags.sniff.delay&&flags.sniff.delay===commute.sniff)
 for(const cursor of Object.values(flags.conversations??{}))if(cursor.voice)cursor.trip??=undefined
 Object.assign(s,location,flags)
 for(const [key,value] of Object.entries(fixtures)){
  const binding=s.bindings.get(key)
  check(binding&&(!value.drawn||binding.f.gift)&&(value.engaged==null||binding.f.service))
  Object.assign(binding,value)
 }
}
function base64(bytes){
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export function encodePassword(s){
 const bytes=[]
 state({bytes,offset:0,writing:true,current:true,state:s},s)
 const sum=crc(bytes,formatSeed(version))
 bytes.push(sum>>>24,(sum>>>16)&255,(sum>>>8)&255,sum&255)
 check(bytes.length<=maxLength*3/4-3)
 return version+base64(bytes)
}
export function decodePassword(text,create=start){
 check(typeof text==='string'&&text.length<=maxLength)
 const code=text.replace(/\s/g,'')
 const prefix=code.slice(0,version.length),legacy=prefix==='W1.'
 check(legacy||prefix==='W2.'||prefix===version)
 const payload=code.slice(version.length)
 const raw=atob(payload.replaceAll('-','+').replaceAll('_','/'))
 const data=Uint8Array.from(raw,c=>c.charCodeAt(0))
 check(data.length>=4&&base64(data)===payload)
 const bytes=data.subarray(0,-4)
 check(crc(bytes,legacy?legacySeed:formatSeed(prefix))===new DataView(data.buffer).getUint32(bytes.length))
 const s=create(),io={bytes,offset:0,legacy,current:prefix===version,state:s,drops:new Map()}
 state(io,s)
 check(io.offset===bytes.length)
 return s
}
