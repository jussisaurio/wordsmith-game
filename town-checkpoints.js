import {running} from './rail-story.js'
import {TownSession} from './town-interactions.js'
import {routeFor,cloakRoute} from './tools/town-paths.js'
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
 hotel:s=>s.room==='veniceEast',
 bar:s=>s.room==='venice',
 cloak:s=>s.room==='venice'&&!!s.world.held('CLOAK'),
 boulevard:s=>s.room==='boulevard',
 museum:s=>s.room==='museum',
 station:s=>s.room==='station',
 allotment:s=>s.room==='allotment',
 spring:s=>s.room==='station'&&!!s.world.held('SPRING')&&!!s.world.held('CLOCK'),
 freight:s=>s.room==='freight',
 colour:s=>s.room==='works'&&running(s)&&!!s.world.held('DYE'),
 works:s=>s.room==='works',
 cinema:s=>s.room==='cinema',
 loop:s=>s.room==='works'&&s.trips>0,
 ship:s=>!!s.departed,
 rocks:s=>s.room==='rocks',
 lighthouse:s=>s.room==='coast',
 diner:s=>s.room==='diner'

}

export const checkpoints=Object.keys(milestones)
export function checkpointRoute(name){
 const photograph=name==='ship'||name==='rocks'
 const colour=name==='colour'||name==='lighthouse'||photograph
 const route=name==='studio'?[['go','S'],['tap','studio']]:
  [...routeFor(1,{collectExtras:false}),['go','W'],['go','S'],['go','W'],['tap','studio'],['tap','lightTable']]
 if(name==='bar'||name==='hotel')route.push(['go','S'],['go',name==='bar'?'W':'E'])
 else if(name==='cloak')route.push(['go','S'],['go','W'],...cloakRoute())
 else if(name==='museum'||name==='boulevard')route.push(['go','S'],['go','S'])
 else if(name==='cinema')route.push(['go','E'],['go','E'])
 else if(name==='diner')route.push(['go','E'],['tap','cab'])
 else if(name==='works')route.push(['go','E'])
 else route.push(['go','W'],['tap','onions'],['split','SPRING ONION'],
  ['use','ONION','onions'],['go','E'],['tap','kit'],
  ['go','S'],['go','S'],['tap','portrait'],['go','N'],['go','W'],...cloakRoute(),['use','CLOAK','gramophone'],['go','E'],['go','N'],['pair','CLOCK','SPRING'],
  ['use','CLOCK SPRING','regulator'],...(colour?[['tap','groom']]:[]),['go','S'],['go','W'],
  ['tap','barTop'],['go','E'],['go','E'],...(photograph?[['tap','drinks']]:[]),
  ['use','PRESS','bedside'],...(colour?[['use','ROSE','bedside']]:[]),['use','OLIVE','bedside'],['split','OLIVE OIL'],['go','W'],['go','N'],['go','E'],['go','S'],['use','OIL','points'],['tap','points'],
  ['go','N'],
  ...(photograph?[
   ['tap','cab'],['tap','supper'],
   ['split','WINEGLASS'],['pair','GLASS','PLATE'],['go','W']
  ]:[]),
  ...(colour?[['go','E'],['use','DYE','projector'],['go','W']]:[]),
  ['tap','porter'],['accept'],
  ...(photograph?[
   ['use','GLASS PLATE','back'],...(name==='ship'?[['tap','crank']]:[]),['tap','shutter'],['tap','back'],
   ['tap','porter'],['accept'],['go','E'],['use','SLIDE','projector'],['go','W'],['tap','porter'],['accept']
  ]:[]))
 return route
}

export function checkpoint(name){
 if(!Object.hasOwn(milestones,name))return null
 const session=new TownSession()
 for(const input of checkpointRoute(name)){
  const action=bindInventory(session.state,input)
  if(!action||!drive(session,action))break
  if(milestones[name](session.state))return session.state
 }
 throw new Error('Unreachable checkpoint '+name)
}
