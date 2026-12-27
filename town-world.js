// Object identity and ownership. An address is a tile, a fixture slot,
// the pack, or the inside of a particular instance (never a spelling).
export const pack='pack'
export const towing='towing'
export const square=(room,n)=>'tile:'+room+':'+n
export const inside=item=>'inside:'+item.id
export const slot=(room,n,name)=>square(room,n)+':'+name

// Every address must round-trip without aliases. In particular inside:01
// must not permit a second, invisible child for owner 1.
function validLocation({at,word},draft,catalog){
 if(at===pack)return catalog.props(word).portable
 if(at===towing)return catalog.has(word,'cart')
 if(!at.startsWith('inside:'))return /^tile:[\w-]+:(0|[1-9]\d*)(:[\w-]+)?$/.test(at)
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
  for(const item of items){
   if(!Number.isSafeInteger(item.id)||item.id<1||item.id>=next||draft.has(item.id)||!item.word?.trim())
    throw Error('Invalid item')
   draft.set(item.id,Object.freeze(item))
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
  for(const [ref,at,inputs,exposure] of edits){
   const create=typeof ref==='string'
   if(!create&&(!ref||draft.get(ref.id)!==ref||touched.has(ref.id)))return false
   if(create&&(!ref.trim()||!at))return false
   const id=create?next++:ref.id,word=create?ref:ref.word
   const parts=create?inputs:ref.parts
   const subject=create?exposure:exposure??ref.subject
   touched.add(id)
   if(at===null)draft.delete(id)
   else if(typeof at==='string'&&at.length)draft.set(id,Object.freeze({id,word,at,...(parts&&{parts}),...(subject&&{subject})}))
   else return false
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
