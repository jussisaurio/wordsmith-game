// One underlying beat can appear in several conversations. Record the value
// of that field and the location the author used, rather than a rendered row.
export function editHistory(limit=100){
 const past=[],future=[]
 let typing
 function edit(line,page,index,action,next=index,group){
  const {obj,key}=line
  const before=structuredClone(obj[key])
  action()
  const after=structuredClone(obj[key])
  if(JSON.stringify(before)===JSON.stringify(after))return
  future.length=0
  if(group&&typing===group)past.at(-1).after=after
  else{
   past.push({obj,key,before,after,page,index,next})
   if(past.length>limit)past.shift()
  }
  typing=group
 }
 function move(from,to,redo){
  typing=null
  const entry=from.pop()
  if(!entry)return
  to.push(entry)
  const {obj,key,page,index,next}=entry
  obj[key]=structuredClone(redo?entry.after:entry.before)
  return {page,index:redo?next:index}
 }
 return {
  edit,
  boundary(){typing=null},
  clear(){past.length=future.length=0;typing=null},
  undo:()=>move(past,future,false),
  redo:()=>move(future,past,true),
  get canUndo(){return !!past.length},
  get canRedo(){return !!future.length}
 }
}
