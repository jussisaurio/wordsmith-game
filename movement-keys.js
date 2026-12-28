const keys={a:'W',d:'E',w:'N',s:'S',arrowleft:'W',arrowright:'E',arrowup:'N',arrowdown:'S'}

// The most recent direction wins. Release must never restart a walk after
// an exit, click or dialog has stopped it, even with OS key repeat.
export function movementKeys(){
 const held=[]
 return {
  get active(){return held.length>0},
  clear(){held.length=0},
  press(e,session){
   const key=e.key.toLowerCase()
   if(!keys[key])return false
   e.preventDefault()
   if(e.repeat)return true
   if(!session.direction)held.length=0
   held.push(key)
   session.move(keys[key])
   return true
  },
  release(e,session){
   const i=held.indexOf(e.key.toLowerCase())
   if(i<0)return
   held.splice(i,1)
   if(i===held.length&&session.direction)session.move(held.length?keys[held.at(-1)]:null)
  }
 }
}
