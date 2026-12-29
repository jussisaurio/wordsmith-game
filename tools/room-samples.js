import {TownSession} from '../town-interactions.js'
import {checkpointRoute} from '../town-checkpoints.js'
import {names} from '../town-map.js'
import {center} from '../town-geometry.js'
import {bindInventory,drive} from './town-replay.js'
import {encodePassword,decodePassword} from '../password.js'
import {Venice} from '../venice-engine.js'
import {rooms} from '../venice-map.js'
import {visits} from './venice-visits.js'
import {replay} from './venice-play.js'
import {draw} from '../town-view.js'
import {drawVenice} from '../venice-view.js'

export function roomSamples(){
 // Use only positions that the controller actually reached.
 const views=new Map()
 function town(s){
  if(!views.has(s.room))views.set(s.room,decodePassword(encodePassword(s)))
 }
 for(const path of ['ship','rocks']){
  const session=new TownSession(),s=session.state
  town(s)
  for(const step of checkpointRoute(path)){
   const a=bindInventory(s,step)
   if(!a||!drive(session,a))throw Error('Route failed at '+step)
   town(s)
  }
 }
 replay(visits(),({before})=>{
  const id='venice-'+before.room
  if(!views.has(id))views.set(id,new Venice(before))
 })
 for(const name of [...Object.keys(names),...Object.keys(rooms).map(room=>'venice-'+room)])
  if(!views.get(name))throw Error('Missing room '+name)
 return views
}

export function paintRoom(c,s,t){
 const [x,y]=center(s.pos)
 const v={x,y,from:s.pos,face:'down',last:-1,hover:-1}
 if(s instanceof Venice)drawVenice(c,s,t,v)
 else draw(c,s,t,v)
}
