import {start} from './town-engine.js'
import {contains,join} from './engine.js'
import {sources,floor,sites} from './town-map.js'
import {commute} from './town-rules.js'
import {pack,towing,square,slot} from './town-world.js'
import {stationWords} from './gramophone.js'
import {results} from './town-results.js'

// V1 stores differences from a fresh town. The checksum covers the tables
// as well as the payload so a changed stock order cannot silently move items.
const stock=start().world.all()
const rooms=Object.keys(sources)
// W1 hashes the original compression table. Append new words after all its
// indices, including stock words, so existing passwords keep their meaning.
const additions=['NOTE']
const originalWords=[...new Set([...results,...stationWords.filter(w=>!additions.includes(w)),...stock.map(item=>item.word)])]
const words=[...originalWords,...additions]
const subjects=[undefined,'monochrome','lighthouse','rocks','ship']
const ports=['grain','fuel','ignition','service']
const rides=['station','sea','rocks']
const names=[...new Set([...Object.values(sites).flatMap(Object.keys),'first','again','ready','sea','idle','waiting','reception'])]
const version='W1.'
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
const seed=crc(new TextEncoder().encode(JSON.stringify([version,stock,rooms,originalWords,subjects,ports,rides,names])))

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
const bool=table([false,true]),room=table(rooms),tile=bounded(149)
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
function address(io,value){
 const [,r,n,port]=value?.split(':')??[]
 const kind=table([pack,towing,'inside','tile',...ports,'luggage'])(io,
  port?.startsWith('luggage-')?'luggage':port??value?.split(':')[0])
 if(kind===pack||kind===towing)return kind
 if(kind==='inside')return 'inside:'+uint(io,Number(r))
 const place=room(io,r),cell=tile(io,Number(n))
 if(kind==='tile')return square(place,cell)
 const name=kind==='luggage'?'luggage-'+uint(io,Number(port?.slice(8))):kind
 return slot(place,cell,name)
}
function parts(io,value,parent,depth=0){
 if(!bool(io,!!value))return
 check(depth<32)
 const pair=[0,1].map(i=>{
  const name=word(io,value?.[i].word)
  return Object.freeze({word:name,parts:parts(io,value?.[i].parts,name,depth+1)})
 })
 check(join(pair[0].word,pair[1].word)===parent)
 return Object.freeze(pair)
}
function item(io,value,original){
 const id=original?.id??uint(io,value?.id)
 const name=original?.word??word(io,value?.word),at=address(io,value?.at)
 const subject=name==='SLIDE'?table(subjects)(io,value?.subject):undefined
 const inputs=original?undefined:parts(io,value?.parts,name)
 return {id,word:name,at,...(subject&&{subject}),...(inputs&&{parts:inputs})}
}
function ownership(io,world){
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
 world.restore({...restored,items:[...initial.filter(Boolean),...added]})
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
 trips:uint,departed:bool,lastRide:table(rides),visitedStops:set(table(rides)),returnStop:place
},true)
const mill=record({angle:real(7),shaft:real(7),speed:real(10),progress:real(1),rotor:word,attempted:bool,latched:bool,tension:real(1)},true)
const oven=record({baking:real(1),bakeSource:tile,baked:bool},true)
const fixture=record({drawn:uint,engaged:bool},true)
function state(io,s){
 const location=place(io,s)
 const flags=story(io,{...s,awake:s.awake||undefined,ending:s.ending??undefined,
  conversations:Object.keys(s.conversations).length?s.conversations:undefined,
  mown:Object.keys(s.mown).length?s.mown:undefined})
 const grinder=s.mill,kitchen=s.production.kitchens[0]
 const motion=mill(io,Object.fromEntries(Object.entries(grinder).filter(([,v])=>v)))
 const baking=oven(io,{baking:kitchen.baking||undefined,bakeSource:kitchen.bakeSource??undefined,baked:kitchen.baked||undefined})
 const fixtures=map(address,fixture)(io,Object.fromEntries([...s.bindings].filter(([,b])=>b.drawn||b.engaged!=null)))
 ownership(io,s.world)
 if(io.writing)return
 check(floor(location.room,location.pos))
 if(flags.returnStop)check(floor(flags.returnStop.room,flags.returnStop.pos))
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
 Object.assign(grinder,motion)
 Object.assign(kitchen,baking)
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
 state({bytes,offset:0,writing:true},s)
 const sum=crc(bytes,seed)
 bytes.push(sum>>>24,(sum>>>16)&255,(sum>>>8)&255,sum&255)
 check(bytes.length<=maxLength*3/4-3)
 return version+base64(bytes)
}
export function decodePassword(text){
 check(typeof text==='string'&&text.length<=maxLength)
 const code=text.replace(/\s/g,'')
 check(code.startsWith(version))
 const payload=code.slice(version.length)
 const raw=atob(payload.replaceAll('-','+').replaceAll('_','/'))
 const data=Uint8Array.from(raw,c=>c.charCodeAt(0))
 check(data.length>=4&&base64(data)===payload)
 const bytes=data.subarray(0,-4)
 check(crc(bytes,seed)===new DataView(data.buffer).getUint32(bytes.length))
 const s=start(),io={bytes,offset:0}
 state(io,s)
 check(io.offset===bytes.length)
 return s
}
