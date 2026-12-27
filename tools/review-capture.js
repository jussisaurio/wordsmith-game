import {createCanvas} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {draw} from '../town-view.js'
import {encodePassword,decodePassword} from '../password.js'
import {Wedding,Exposure} from '../wedding.js'
import {drawWedding} from '../wedding-scene.js'
import {drawExposure} from '../exposure-scene.js'
import {Departure,drawDeparture} from '../departure.js'
import {opening,titles} from '../town-lines.js'
import {TownSession} from '../town-interactions.js'
import {bindInventory,drive} from './town-replay.js'
import {checkpointRoute,checkpoint} from '../town-checkpoints.js'
import {start} from '../town-engine.js'

const dir='.local-audit/dialogue'
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,20)
export function capture(){
 globalThis.OffscreenCanvas=createCanvas
 globalThis.document={createElement:()=>createCanvas(1,1)}
 mkdirSync(dir+'/frames',{recursive:true})
 const cards=new Map(),shots=new Map()
 function save(key,render){
  if(!shots.has(key)){
   const canvas=createCanvas(480,320),c=canvas.getContext('2d')
   c.imageSmoothingEnabled=false
   render(c)
   const png=canvas.toBuffer('image/png'),id=createHash('sha256').update(png).digest('hex').slice(0,20)
   writeFileSync(dir+'/frames/'+id+'.png',png)
   shots.set(key,id)
  }
  return shots.get(key)
 }
 function frame(code,id,motion){
  return save(code+'|'+id+'|'+motion,c=>{
   const s=decodePassword(code)
   draw(c,s,2,{from:s.pos,face:'up',last:-1,hover:-1,talk:s.sites[s.room][id],
    motion:motion?{room:s.room,kind:motion,time:1.75}:null})
  })
 }
 function add(data,example){
  const key=digest(data)
  if(!cards.has(key))cards.set(key,{...data,key,examples:[]})
  cards.get(key).examples.push(example)
 }
 function collect(s,before,reply,route,previous,changes){
  if(s.ending&&!decodePassword(before).ending)return // replaced by the wedding sequence
  const {id,speaker,lines,offer,motion,outcome}=reply
  const after=encodePassword(s)
  const frames=[frame(after,id)]
  if(motion||changes?.summary){
   if(motion)frames.unshift(frame(after,id,motion))
   frames.unshift(frame(before,''))
  }
  add({room:s.room,id,speaker,lines,choices:offer?[offer.label,offer.decline]:[],motion,cue:reply.exchange?.page,outcome:outcome?.text,exchange:changes?.summary||undefined},
   {route,previous,before,after,pack:s.bag,frames})
 }
 function film(name,sequence,render,state){
  const before=encodePassword(state)
  for(const [index,beat] of sequence.beats.entries()){
   if(!beat.line)continue
   sequence.index=index
   sequence.time=beat.duration/2
   const image=save(name+index,c=>render(c,sequence,2,false,state))
   add({room:name,id:beat.id,speaker:titles[beat.id]??beat.id,lines:[beat.line],choices:[]},
    {route:name+' beat '+index,frames:[image],before,pack:state.bag})
  }
 }
 function finish(gaps,missed){
  const fresh=start()
  collect(fresh,encodePassword(fresh),opening,'Play',[])
  film('wedding',new Wedding('CAKE'),drawWedding,checkpoint('wedding'))
  film('exposure',new Exposure(),drawExposure,checkpoint('station'))
  for(const dest of ['loop','ship','rocks']){
   const g=new TownSession(undefined,event=>{
    const action=event.result
    if(action?.sequence==='departure'&&action.route!=='home')
     film('departure-'+action.route,new Departure(action),drawDeparture,g.state)
   })
   const inputs=checkpointRoute(dest)
   if(dest==='loop')inputs.push(['tap','porter'],['accept'])
   for(const input of inputs){
    const command=bindInventory(g.state,input)
    if(!command||!drive(g,command))throw Error('Departure replay failed '+dest+' '+input)
   }
  }
  for(const gap of gaps){
   const [key,line]=gap.split(' — ')
   add({room:'unobserved',id:key.split('.')[1],lines:[line],source:key},{route:key,frames:[]})
  }
  const queue=[...cards.values()]
  for(const card of queue)card.revision=digest(card)
  writeFileSync(dir+'/queue.json',JSON.stringify({queue,missed:[...missed]}))
  console.error(queue.length+' review cards, '+shots.size+' frames')
 }
 return {collect,finish}
}
