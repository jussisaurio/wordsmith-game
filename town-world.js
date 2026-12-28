// Object identity and ownership. An address is a tile, a fixture slot,
// the pack, or the inside of a particular instance (never a spelling).
import {join} from './engine.js'

export const pack='pack'
export const towing='towing'
export const square=(room,n)=>'tile:'+room+':'+n
export const inside=item=>'inside:'+item.id
export const slot=(room,n,name)=>square(room,n)+':'+name

// A compound owns its seams, never live references to the original items.
// Snapshot imports and newly composed items cross the same boundary.
const nonempty=value=>typeof value==='string'&&value.trim().length>0
function craftNode(input,combine,depth=0){
 const {word,subject,parts}=input??{}
 if(!nonempty(word)||subject!=null&&!nonempty(subject))return
 const node={word}
 if(subject)node.subject=subject
 if(parts!=null){
  if(depth>=32||!Array.isArray(parts)||parts.length!==2)return
  if(combine(parts[0]?.word,parts[1]?.word)!==word)return
  const left=craftNode(parts[0],combine,depth+1),right=craftNode(parts[1],combine,depth+1)
  if(!left||!right)return
  node.parts=Object.freeze([left,right])
 }
 return Object.freeze(node)
}

function itemAt(id,at,input,combine){
 if(!nonempty(at))return
 const node=craftNode(input,combine)
 return node&&Object.freeze({id,at,...node})
}

// Existing items already own frozen parts. Moving one leaves the tree intact.
function moveItem(draft,item,at,subject){
 if(at===null)return draft.delete(item.id)
 if(!nonempty(at)||subject!=null&&!nonempty(subject))return false
 draft.set(item.id,Object.freeze({...item,at,...(subject&&{subject})}))
 return true
}

// Every address must round-trip without aliases. In particular inside:01
// must not permit a second, invisible child for owner 1.
function validLocation({at,word},draft,catalog){
 if(at===pack)return catalog.props(word).portable
 if(at===towing)return catalog.has(word,'cart')
 if(!at.startsWith('inside:'))return (catalog.isObject?.(word)??true)&&/^tile:[\w-]+:(0|[1-9]\d*)(:[\w-]+)?$/.test(at)
 const owner=draft.get(Number(at.slice(7)))
 if(!owner||inside(owner)!==at||owner.at.startsWith('inside:'))return false
 if(owner.at===pack&&!catalog.props(word).portable)return false
 return catalog.fits(owner.word,word)
}

// The spelling is the craft input. The subject distinguishes photographs
// with different contents. IDs still identify physical instances in commands.
export const inventoryKey=({word,subject})=>JSON.stringify([word,subject])
function indexLocations(draft,catalog,report){
 const slots=new Map(),carried=new Set()
 for(const item of draft.values()){
  if(!validLocation(item,draft,catalog))return null
  if(item.at===pack){
   const key=inventoryKey(item)
   if(carried.has(key)){
    report?.({item,word:item.word})
    return null
   }
   carried.add(key)
   continue
  }
  if(slots.has(item.at))return null
  slots.set(item.at,item)
 }
 return slots
}

export class World {
 #byId=new Map()
 #next=1
 #byAddress=new Map()
 #initial
 get initial(){return this.#initial}
 // Only observe the synchronous commit attempt. Previewing a move never
 // leaves feedback behind, and a successful alternative discards rejections.
 #report
 attempt(run){
  let duplicate
  const previous=this.#report
  this.#report=issue=>{duplicate??=issue}
  try{
   const result=run()
   return {result,duplicate:result===false?duplicate:undefined}
  }finally{this.#report=previous}
 }
 duplicate(item,word,requested=word){
  this.#report?.({item,word,requested})
 }
 #created=new Set()
 #collected=new Set()
 constructor(catalog,stock={},bindings){
  this.catalog=catalog
  this.combine=catalog.join??join
  const initial=[]
  for(const [room,items] of Object.entries(stock)){
   for(const [n,word] of Object.entries(items))initial.push([word,square(room,n),null,bindings?.get(square(room,n))?.f.initialSubject])
  }
  if(!this.apply(initial))throw Error('Invalid starting layout')
  this.#initial=Object.freeze(this.all())
  this.#created.clear()
 }
 get collectedWords(){return [...this.#collected]}
 get createdWords(){return [...this.#created]}
 snapshot(){
  return {next:this.#next,items:this.all(),created:this.createdWords,collected:this.collectedWords}
 }
 // Rebuild indexes in one transaction. Replaying acquisitions would change
 // discovery order and assign new IDs to loads, owners and stowed luggage.
 restore({next,items,created,collected}){
  const draft=new Map()
  if(!Number.isSafeInteger(next)||next<1)throw Error('Invalid item sequence')
  for(const source of items){
   const {id,at}=source
   if(!Number.isSafeInteger(id)||id<1||id>=next||draft.has(id))throw Error('Invalid item')
   const item=itemAt(id,at,source,this.combine)
   if(!item)throw Error('Invalid item')
   draft.set(id,item)
  }
  const slots=indexLocations(draft,this.catalog,this.#report)
  if(!slots)throw Error('Invalid ownership')
  const made=new Set(created),taken=new Set(collected)
  this.#byId=draft
  this.#byAddress=slots
  this.#next=next
  this.#created=made
  this.#collected=taken
 }
 all(){return [...this.#byId.values()]}
 byId(id){return this.#byId.get(id)}
 at(address){return this.#byAddress.get(address)}
 child(item){return item&&this.at(inside(item))}
 carried(key){
  const tow=this.at(towing)
  return tow&&(tow.id===key||tow.word===key)?tow:this.held(key)
 }
 held(key){
  if(typeof key==='number'){
   const item=this.#byId.get(key)
   return item?.at===pack?item:undefined
  }
  const matches=this.all().filter(it=>it.at===pack&&it.word===key)
  return matches.length===1?matches[0]:undefined
 }
 // Each edit is [existing instance or new spelling, destination or null].
 // Validate the final layout before publishing, so a failed multi-object
 // operation cannot lose an ingredient, leave a dangling load, or half-swap.
 apply(edits){
  const commit=this.prepare(edits)
  return commit?commit():false
 }
 // Published indexes are immutable snapshots. A prepared transaction may
 // only publish against the exact snapshot it validated.
 prepare(edits){
  const base=this.#byId
  let next=this.#next
  const draft=new Map(this.#byId),touched=new Set()
  for(const [ref,at,parts,subject] of edits){
   if(typeof ref==='string'){
    const item=itemAt(next++,at,{word:ref,parts,subject},this.combine)
    if(!item)return false
    draft.set(item.id,item)
    touched.add(item.id)
    continue
   }
   if(!ref||base.get(ref.id)!==ref||touched.has(ref.id))return false
   if(!moveItem(draft,ref,at,subject))return false
   touched.add(ref.id)
  }
  const slots=indexLocations(draft,this.catalog,this.#report)
  if(!slots)return false
  return ()=>{
   if(this.#byId!==base)return false
   this.#byId=draft
   this.#byAddress=slots
   // Only committed creations count. A transfer or preview never creates a word.
   for(let id=this.#next;id<next;id++)this.#created.add(draft.get(id).word)
   // A drag may put something in the pack and use it in the same gesture.
   for(const id of touched){
    const item=draft.get(id)
    if(item?.at===pack)this.#collected.add(item.word)
   }
   this.#next=next
   return true
  }
 }
}
