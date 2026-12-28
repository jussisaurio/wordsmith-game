import {pixelGrid} from '../pixel-grid.js'
import {createCanvas} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync} from 'node:fs'
import {contextRevision} from './review-context.js'
import {createHash} from 'node:crypto'
import {draw} from '../town-view.js'
import {encodePassword,decodePassword} from '../password.js'
import {opening} from '../town-lines.js'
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
   const canvas=createCanvas(480,320),c=pixelGrid(canvas)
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
  add({room:s.room,id,speaker,lines,actors:reply.actors,choices:offer?[offer.label,offer.decline]:[],motion,cue:reply.exchange?.page,outcome:outcome?.text,exchange:changes?.summary||undefined},
   {route,previous,before,after,pack:s.bag,frames})
 }
 function film({name,sequence,render,state,route,context},lines){
  const previous=[],timeline=[]
  // Include silent shots too. A changed sign or reaction earlier in a scene
  // must reopen downstream verdicts even when the words didn't change.
  for(const [index,beat] of sequence.beats.entries()){
   sequence.index=index
   sequence.time=Number.isFinite(beat.duration)?beat.duration/2:0
   const times=beat.reviewTimes??[2]
   for(const time of times){
    const frame=save(name+'|'+index+'|'+time,c=>render(c,sequence,time,false,state))
    timeline.push({shot:beat.shot+(times.length>1?' '+time+'s':''),frame})
   }
   const image=timeline.at(-1).frame
   const page=lines.find(line=>line.index===index)
   if(!page)continue
   const {id,speaker,line}=page
   add({room:name,id,speaker,lines:[line],choices:beat.advance?[beat.advance]:[],film:true,beat:index+1},
    {route:(route??name)+' → beat '+(index+1),frames:[image],previous:[...previous],
     timeline:[...timeline],context})
   previous.push(speaker+'  '+line)
  }
 }
 function finish(gaps,missed){
  const fresh=start()
  collect(fresh,encodePassword(fresh),opening,'Play',[])
  for(const gap of gaps){
   const [key,line]=gap.split(' — ')
   add({room:'unobserved',id:key.split('.')[1],lines:[line],source:key},{route:key,frames:[]})
  }
  const queue=[...cards.values()]
  for(const card of queue)card.revision=digest(card)
  writeFileSync(dir+'/queue.json',JSON.stringify({queue,missed:[...missed]}))
  console.error(queue.length+' review cards, '+shots.size+' frames')
 }
 let veniceRevision
 function venice(card,example){
  veniceRevision??=contextRevision()
  add(card,{veniceRevision,...example})
 }
 return {collect,film,venice,finish}
}
