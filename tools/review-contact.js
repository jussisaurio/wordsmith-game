// A speaker can meet the player through several targets. Do not let a
// familiar greeting elsewhere stand in for the actual first encounter.
export function firstContacts(card,decode){
 if(card.script)return [{kind:'knowledge',action:card.script,index:0}]
 if(card.film)return card.examples.map((e,index)=>({
  kind:'knowledge',action:'beat '+card.beat,index
 }))
 const routes=new Map()
 for(const [index,e] of card.examples.entries()){
  const action=e.route.split(' → ').at(-1)
  if(!e.before||!e.after||!action.includes(' '))continue
  const {conversations}=decode(e.before)
  if(conversations[card.id]||Object.values(conversations).some(c=>c.voice===card.id))continue
  if(e.previous?.some(line=>line.startsWith(card.id+'  ')))continue
  const [verb,...target]=action.split(' ')
  const kind=verb==='tap'?(target.join(' ')===card.id?'talk':'prop'):'action'
  if(!routes.has(action))routes.set(action,{kind,action,index})
 }
 return [...routes.values()]
}

export function evidenceComplete(card,evidence){
 if(card.script&&(!card.context?.token||!card.context.timeline?.length||!card.contacts?.length))return false
 return (card.contacts??[]).every(({action})=>{
  const row=evidence?.[action]
  const required=['cause','inference','risk']
  if(card.film||card.script)required.push('source')
  if(card.script){
   if(row?.token!==card.context.token)return false
   required.push('continuity','motion','audio','feeling','aim','plain','voice')
  }
  return required.every(k=>typeof row?.[k]==='string'&&row[k].trim())
 })
}
