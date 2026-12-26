import {TownSession} from './town-interactions.js'
import {routeFor} from './tools/town-paths.js'
import {bindInventory,drive} from './tools/town-replay.js'

// Stop at observable milestones, independent of how many inputs it takes to
// reach them. The ceremony and its aftermath share the same finished world.
const delivered=s=>!!s.ending
const milestones={
 flour:s=>s.milled,
 bakery:s=>s.room==='bakery',
 quay:s=>s.baked&&s.room==='quay',
 delivery:s=>s.room==='island',
 wedding:delivered,
 after:delivered,
 square:s=>s.room==='square'&&s.ending,
 studio:s=>s.room==='darkroom'&&!s.ending,
 darkroom:s=>s.room==='darkroom',
 station:s=>s.room==='station'

}

export function checkpoint(name){
 if(!Object.hasOwn(milestones,name))return null
 const session=new TownSession()
 const route=name==='studio'?[['go','S'],['tap','studio']]:
  [...routeFor(1,{collectExtras:false}),['go','W'],['go','S'],['go','W'],['tap','studio'],['tap','weddingPrint']]
 for(const input of route){
  const action=bindInventory(session.state,input)
  if(!action||!drive(session,action))break
  if(milestones[name](session.state))return session.state
 }
 throw new Error('Unreachable checkpoint '+name)
}
