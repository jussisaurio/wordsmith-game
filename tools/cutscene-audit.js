// One set of real sequences drives both the text audit and visual queue.
import {Wedding,Exposure} from '../wedding.js'
import {drawWedding} from '../wedding-scene.js'
import {drawExposure} from '../exposure-scene.js'
import {Departure,drawDeparture} from '../departure.js'
import {titles} from '../town-lines.js'
import {TownSession} from '../town-interactions.js'
import {checkpoint,checkpointRoute} from '../town-checkpoints.js'
import {drive,bindInventory} from './town-replay.js'
import {profileFor} from './review-cast.js'

export function cutscenes(){
 const wedding=checkpoint('wedding'),station=checkpoint('station')
 const scenes=[
  {name:'wedding',sequence:new Wedding(wedding.ending),render:drawWedding,state:wedding},
  {name:'exposure',sequence:new Exposure(),render:drawExposure,state:station}
 ]
 const routes=new Set()
 for(const dest of ['loop','ship','rocks','lighthouse']){
  const g=new TownSession(undefined,event=>{
   const action=event.result
   if(action?.sequence!=='departure')return
   const {route,family,firstLook}=action
   const name='departure-'+route+(route==='sea'&&!firstLook?'-return':'')
   if(routes.has(name))return
   routes.add(name)
   scenes.push({name,sequence:new Departure(action),render:drawDeparture,
    route:dest+' → '+route,context:{family,firstLook:!!firstLook}})
  })
  const inputs=checkpointRoute(dest)
  if(dest==='loop')inputs.push(['tap','porter'],['accept'])
  if(dest==='lighthouse')inputs.push(['tap','porter'],['accept'],['tap','porter'],['accept'])
  for(const input of inputs){
   const command=bindInventory(g.state,input)
   if(!command||!drive(g,command))throw Error('Departure replay failed '+dest+' '+input)
  }
 }
 return scenes
}

export function filmLines({name,sequence}){
 const lines=[]
 for(const [index,beat] of sequence.beats.entries()){
  if(!('line' in beat)&&!beat.speaker&&!beat.id)continue
  const {id,line}=beat,speaker=beat.speaker??titles[id]??id
  if(!id||!speaker||typeof line!=='string'||!line.trim()||/\b(undefined|null)\b/.test(line))
   throw Error('Invalid cutscene dialogue in '+name+' beat '+(index+1))
  profileFor({room:name,id,speaker})
  lines.push({index,id,speaker,line})
 }
 return lines
}
