import {visits,parcel} from './venice-visits.js'
import {Venice} from '../venice-engine.js'
import {ChapterSession} from '../chapter-session.js'
import {rooms,edges} from '../venice-map.js'

// Keep the route vocabulary in player actions. No teleportation, flag writes,
// spawned ingredients or direct world edits are available to these scripts.
export function* crossings(){
 for(const roof of [true,false])for(const lift of ['pump','grow'])
  for(const access of ['bell','air','glass'])for(const direct of [true,false])
   yield {roof,lift,access,direct}
}

export function crossing({roof,lift,access,direct}){
 const actions=[]
 const tap=(site,word)=>actions.push(word?['use',word,site]:['tap',site])
 const split=word=>actions.push(['split',word])
 const hold=site=>actions.push(['hold',site])
 const join=(a,b)=>actions.push(['join',a,b])
 function feed(word){
  tap('W');tap('N');tap('W');tap('saurus',word);tap('E');tap('S');tap('E')
 }
 tap('S')
 if(direct){tap('gilder');tap('vera')}
 if(!roof){tap('heels');split('HIGH HEELS')}
 tap('E');tap('bottle');tap('amalgam');split('MERCURY THERMOMETER');tap('N');tap('W')
 feed('MERCURY');split('QUICKSILVER')
 const alt=direct&&roof&&access==='air'
 if(alt)feed('QUICK')
 tap('steamer');tap('glue');split('SUPERGLUE')
 if(access==='air'){tap('horn');split('AIR HORN')}
 tap('S');tap('W')
 if(direct){
  const quick=alt?'FAST':'QUICK'
  join('SUPER',quick);tap('alba','SUPER '+quick)
 }else{tap('alba','QUICK');tap('alba','SUPER')}
 tap('flag');split('GIANT PLASTIC TROPHY')
 if(access==='bell'||lift==='pump'){
  tap('board');tap('E');feed('SPRINGBOARD');split('DIVING BOARD');tap('W')
 }
 tap('N')
 if(access==='air'){
  tap('tank');tap('E');tap('S');feed('AQUARIUM');split('FISH TANK');tap('N');tap('W')
  join('TANK','AIR')
 }
 tap('E');tap('bridge')
 if(roof)tap('deckhouse','LOW')
 else tap('bridge','HIGH')
 if(lift==='pump')tap('bell','DIVING')
 else tap('porter','GIANT')
 if(access==='bell'&&lift!=='pump')tap('secured','DIVING')
 if(access!=='bell'&&lift==='pump')hold('secured')
 if(access==='glass')join('GIANT','BOTTLE')
 tap(access==='bell'?'secured':'bell')
 tap('pelican');tap('launch');tap(direct?'rope':'S');tap('S')
 const size=alt?'HUGE':'GIANT',shrink=alt?'MODEL':'MINIATURE'
 if(alt){feed('GIANT');feed('MINIATURE')}
 if(access!=='glass')join(size,'BOTTLE')
 tap('S');tap('N')
 if(alt){tap('steamer');tap('wool');split('STEEL WOOL');tap('S');tap('steamer','STEEL')}
 tap('dock',size+' BOTTLE')
 tap('captain');tap('steamer',shrink);tap('dock')
 tap('skipper');tap('keeper');tap('meal');split('MEATBALLS')
 if(alt)hold('landing')
 tap('landing')
 if(!alt){tap('wool');split('STEEL WOOL')}
 join('STEEL','BALLS')
 tap('shaft');tap('S');tap('keeper','DRAWING')
 tap('landing');tap('shaft','RING');tap('shaft','STEEL BALLS')
 tap('S');tap('linaLight','STEEL BALLS');tap('skipper')
 return {actions,size,shrink}
}

// Keep crossing IDs stable across the controller, review and audit tools.
const variants=[...crossings()]
export const sailingRoutes=variants.map((_,i)=>i?'voyage'+(i+1):'voyage')
const tours={visits,hand:()=>parcel('hand'),post:()=>parcel('post'),share:()=>parcel('share')}
export const extraRoutes=Object.keys(tours)
export const allRoutes=[...sailingRoutes,...extraRoutes]
export function routeActions(name){
 if(Object.hasOwn(tours,name))return tours[name]()
 const variant=variants[sailingRoutes.indexOf(name)]
 if(!variant)throw Error('Unknown voyage '+name)
 return crossing(variant).actions
}

// The wreck and ship briefing run before the first playable frame. Restored
// passwords bypass both, including older ones that predate the briefing.
export function arrival(){
 const state=new Venice(),opening=[state.intro()]
 for(let event;(event=state.nextScene());)opening.push(event)
 return {state,opening}
}

export function player(state=arrival().state){
 const events=[]
 const session=new ChapterSession(state,event=>events.push(event))
 function key(word){
  const item=state.world.held(word)
  if(!item)throw Error('Missing '+word+' in '+state.hand.map(i=>i.word))
  return item.id
 }
 function play([verb,a,b]){
  events.length=0
  if(verb==='split')session.separate(key(a))
  else if(verb==='join')session.combine(key(a),key(b))
  else{
   if(!['tap','hold','use'].includes(verb))throw Error('Unknown action '+verb)
   const site=verb==='use'?b:a
   const n=edges[site]??rooms[state.room].sites[site]
   if(n==null)throw Error('No '+site+' in '+state.room)
   session.target(n,verb==='hold'?'hold':'',verb==='use'?key(a):null)
   session.tick(3)
  }
  for(let page;(page=state.nextScene());)events.push(page)
  return events.slice()
 }
 return {state,play}
}

export function replay(actions,observe=()=>{},state=arrival().state){
 const runner=player(state)
 for(const [index,action] of actions.entries()){
  const before=state.save()
  const events=runner.play(action)
  if(!events[0]?.ok)throw Error([index+1,before.room,...action,events[0]?.text??'unreachable'].join(' '))
  observe({index,action,before,state,events})
 }
 return state
}
