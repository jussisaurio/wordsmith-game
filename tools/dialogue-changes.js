// Probe the actual pack delta so new NPC interactions are covered even
// when they don't use today's gift or handover rules.
function difference(a,b){
 const remaining=b.slice()
 return a.filter(word=>{
  const i=remaining.indexOf(word)
  if(i<0)return true
  remaining.splice(i,1)
  return false
 })
}
// A speaker may comment on a fixture swap. Verify the exact same two
// instances traded places before treating the returned item as a pickup.
function swapped(world,outgoing,incoming){
 if(!world)return false
 const {before,after}=world
 const installed=before.find(i=>i.at==='pack'&&i.word===outgoing&&after.byId(i.id)?.at.startsWith('tile:'))
 if(!installed)return false
 const prior=before.find(i=>i.at===after.byId(installed.id).at)
 return prior?.word===incoming&&after.byId(prior.id)?.at==='pack'
}
export function dialogueChanges(before,after,{lines,exchange},world){
 const gains=difference(after,before),losses=difference(before,after)
 const summary=[...losses.map(w=>'−'+w),...gains.map(w=>'+'+w)].join(' ')
 const invalid=exchange?
  gains.length!==1||exchange.received!==gains[0]||
  losses.length>1||exchange.given!==losses[0]||
  !Number.isInteger(exchange.page)||!lines[exchange.page]?.trim()
  :gains.length>0&&!(gains.length===1&&losses.length===1&&swapped(world,losses[0],gains[0]))
 return {summary,invalid}
}
