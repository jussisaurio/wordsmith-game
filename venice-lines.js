import {scale} from './venice-physics.js'
import {turns} from './dialogue-turns.js'
import {book} from './dialogue.js'
export function assembleScenes({ceremony,warning,honour,...scenes}){
 return {...scenes,arrival:[...scenes.arrival,...scenes.breakdown],honour:[...ceremony,...honour],early:[...ceremony,...warning],abdicate:warning}
}
// Stage directions refer to the authored beat. Extra turns hold its pose.
const beats=new WeakMap()
export const sourcePage=(scene,page)=>beats.get(scene)?.[page]??page
export function lastBeatStart(scene){
 const pages=beats.get(scene)
 return pages?pages.indexOf(pages.at(-1)):scene.length-1
}
export function playScene(rows){
 const pages=[]
 const scene=rows.flatMap(([id,value],index)=>{
  const lines=turns(id,value)
  pages.push(...lines.map(()=>index))
  return lines
 })
 beats.set(scene,pages)
 return scene
}
export const scenes=Object.fromEntries(Object.entries(assembleScenes(book.venice.scenes))
 .map(([key,rows])=>[key,playScene(rows)]))
export function lines(id, v) {
  const reply=book.venice.replies[id]
  switch (id) {
    case 'saurus':return v.fed?reply.fed:v.repeat?reply.repeat:reply.first
    case 'lina':
      if (v.linaHome) return reply.home
      if (v.linaAboard) return reply.aboard
      return v.repeat
        ? reply.repeat
        : reply.first
    case 'beppe':
      if (v.pieSent) return reply.delivered
      if (v.pieLoaded) return reply.loaded
      return v.repeat ? reply.repeat :
        reply.first
    case 'alba':
      if (v.prize) return v.race==='ida' ? reply.lostRematch : reply.won
      if (v.repeat) return reply.repeat
      return reply.first
    case 'ida':
      if (v.prize) return v.race==='ida' ? reply.wonRematch : reply.lost
      return v.repeat ? reply.repeat :
        reply.first
    case 'pia':
      if (v.pieSent) return reply.delivered
      if (v.pieLoaded) return reply.loaded
      return v.repeat ? reply.repeat :
        reply.first
    case 'bruna':
      if (v.awakeBill) return reply.awakeBill
      if (v.repeat && v.bell?.includes('DIVING')) return reply.divingBell
      if (!v.clearBridge) return v.repeat ? reply.jammedRepeat :
        reply.jammed
      return reply.clearBridge
    case 'vera':
      if (v.awakeBill) return reply.awakeBill
      if (v.clearBell) return reply.openHall
      if (v.abdicated) return reply.abdicated
      return v.repeat ? reply.repeat :
        reply.first
    case 'captain':
      if (!v.abdicated && (v.awakeBill||v.awakeWalrus)) return reply.missingMate
      if (!v.clearBridge) return v.repeat ? reply.jammedRepeat : reply.jammed
      if (!v.awakeBill) return reply.findBill
      if (v.boarded || v.loaded) return reply.boarded
      if (scale(v.steamer)<1) return reply.miniature
      return reply.ready
    case 'groom':
      if (v.abdicated) return reply.abdicated
      if (!v.honoured) return reply.missingBear
      return v.repeat ? reply.repeat : reply.first
    case 'mate':
      if (v.abdicated) return v.repeat  ? reply.abdicatedRepeat : reply.abdicated
      return reply.posing
    case 'pilot':
      if (!v.honoured&&!v.abdicated) return v.repeat  ? reply.bearRepeat : reply.bear
      if (!v.awakeBill) return v.repeat ? reply.billRepeat : reply.bill
      return v.repeat  ? reply.visitorRepeat : reply.visitor
    case 'master':
      if (v.abdicated) return reply.abdicated
      return v.repeat  ? reply.repeat : reply.first
    case 'postmistress':
      return v.repeat ? reply.repeat : reply.first
    case 'porter':
      if (!v.clearBridge) return reply.jammed
      if (!v.clearBell) return reply.blocked
      return v.repeat  ? reply.repeat : reply.open
    case 'gilder':
      return v.abdicated  ? reply.abdicated : reply.posing
    case 'keeper':
      if (v.linaHome) return reply.home
      return v.repeat ? reply.repeat :
        reply.first
    case 'bill':
      if (v.dotRide) return reply.dotRide
      return v.repeat  ? reply.repeat : reply.first
    case 'walrus':
      return v.repeat  ? reply.repeat : reply.first
    case 'dot':
      if (v.dotRide) return reply.dotRide
      return v.repeat  ? reply.repeat : reply.first
    default:
      return []
  }
}
