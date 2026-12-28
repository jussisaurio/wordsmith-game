// Capture the source before walking. Both legs of a drag use ordinary
// commands, so an interrupted or rejected second leg leaves the pickup intact.
export function pickupOnArrival(session,state,from,{combineWith,destination,confirm},{take,finish,carrying}){
 const id=session.pickup(from)?.id,room=state.room
 return ()=>{
  if(id==null||state.room!==room||session.pickup(from)?.id!==id)return finish(false)
  if(combineWith!=null&&!state.world.held(combineWith))return finish(false)
  const result=take()
  if(result!==false&&result?.ok!==false&&!result?.sequence&&!result?.scene&&room===state.room){
   if(combineWith!=null&&state.world.held(id))return session.combine(id,combineWith,confirm)
   if(destination!=null&&state.world.carried(id)){
    carrying(result)
    return session.target(destination,null,id,confirm)
   }
  }
  finish(result)
 }
}
