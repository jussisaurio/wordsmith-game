// Named slots have one value at a time. Every card is a guarded transition.
// The reader and the exhaustive audit consume exactly the same transitions.
export function storyboard(initial, cards, validate, ended) {
 const byId=new Map(cards.map(card=>[card.id,card]))
 if(byId.size!==cards.length) throw Error('Duplicate scene ID')
 for(const card of cards){
  for(const field of [...Object.keys(card.needs),...Object.keys(card.changes)])
   if(!Object.hasOwn(initial,field))throw Error(card.id+' unknown slot '+field)
  card.guards=Object.entries(card.needs).map(([field,values])=>[field,values.split('|')])
 }
 const unmet=(state,card)=>card.guards.filter(([key,allowed])=>!allowed.includes(state[key]))
 const ready=(state,card)=>card.guards.every(([key,allowed])=>allowed.includes(state[key]))
 function step(state,id){
  const card=byId.get(id)
  if(!card||!ready(state,card))throw Error('Unavailable beat '+id)
  const next={...state,...card.changes}
  validate(next)
  return next
 }
 validate(initial)
 return {initial,cards,byId,ready,unmet,step,ended}
}

// Explore histories only once per distinct physical state. Reverse search
// proves every reachable state has a way out, even with no undo available.
export function auditBoard(board){
 const {initial,cards,ready,step,ended}=board
 const fields=Object.keys(initial)
 const key=s=>JSON.stringify(fields.map(f=>s[f]))
 const states=[initial],indices=new Map([[key(initial),0]]),incoming=[[]]
 const parents=[null],used=new Set(),ends=[]
 function explain(i){
  const path=[]
  while(i){const [prev,id]=parents[i];path.push(id);i=prev}
  return path.reverse().join(' ')
 }
 let edges=0
 for(let i=0;i<states.length;i++){
  const s=states[i]
  if(ended(s))ends.push(i)
  for(const card of cards){
   if(!ready(s,card))continue
   if(ended(s))throw Error('Action after ending: '+explain(i)+' '+card.id)
   let next
   try{ next=step(s,card.id) }catch(e){throw Error(explain(i)+' '+card.id+' → '+e.message)}
   const hash=key(next)
   if(!indices.has(hash)){
    indices.set(hash,states.length);states.push(next)
    parents.push([i,card.id]);incoming.push([])
   }
   const j=indices.get(hash)
   if(i===j)throw Error('No state change: '+explain(i)+' '+card.id)
   incoming[j].push(i);edges++;used.add(card.id)
  }
 }
 if(!ends.length)throw Error('No reachable ending')
 const escapes=new Set(ends)
 for(const i of escapes)for(const prev of incoming[i])escapes.add(prev)
 if(escapes.size!==states.length){
  const i=states.findIndex((_,j)=>!escapes.has(j))
  throw Error('No route out after '+explain(i))
 }
 for(const {id} of cards)if(!used.has(id))throw Error('Unreachable card '+id)
 return {states:states.length,edges,endings:ends.length,shortest:explain(ends[0])}
}

// Challenge necessity independently of solvability. Retain the shortest
// counterexample so a new alternate route can be judged on its merits.
export function assertRequired(board,contributions){
 for(const [role,actions] of Object.entries(contributions)){
  for(const id of actions)if(!board.byId.has(id))throw Error('Unknown action '+id)
  const seen=new Set(),queue=[[board.initial,null]]
  for(let i=0;i<queue.length;i++){
   const [state,parent]=queue[i]
   if(board.ended(state)){
    const path=[]
    for(let edge=parent;edge;edge=queue[edge[0]][1])path.unshift(edge[1])
    throw Error('Ending without '+role+' via '+path.join(' '))
   }
   for(const card of board.cards){
    if(actions.includes(card.id)||!board.ready(state,card))continue
    const next=board.step(state,card.id),key=JSON.stringify(Object.values(next))
    if(seen.has(key))continue
    seen.add(key)
    queue.push([next,[i,card.id]])
   }
  }
 }
}
