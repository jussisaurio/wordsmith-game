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
export function dialogueChanges(before,after,{lines,exchange}){
 const gains=difference(after,before),losses=difference(before,after)
 const summary=[...losses.map(w=>'−'+w),...gains.map(w=>'+'+w)].join(' ')
 const invalid=exchange?
  gains.length!==1||exchange.received!==gains[0]||
  losses.length>1||exchange.given!==losses[0]||
  !Number.isInteger(exchange.page)||!lines[exchange.page]?.trim()
  :gains.length>0
 return {summary,invalid}
}
