import {setImmediate} from 'node:timers/promises'
import {createCanvas} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {parseArgs} from 'node:util'
import {playtestDOM} from '../playtest-dom.js'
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
import {pixelGrid} from '../pixel-grid.js'
import {roomGallery} from './room-gallery.js'

const {values}=parseArgs({options:{frames:{type:'string'},fps:{type:'string'},save:{type:'string'},compare:{type:'string'}}})
const dir='.local-audit/rooms'
const gallery=roomGallery(dir,values)
const total=gallery?.count??Number(values.frames??3),fps=gallery?.rate??Number(values.fps??30)
if(!Number.isSafeInteger(total)||total<1||!Number.isFinite(fps)||fps<=0)throw Error('Use a positive frame count and rate')
const {document,OffscreenCanvas}=playtestDOM()
Object.assign(globalThis,{document,OffscreenCanvas})
mkdirSync(dir,{recursive:true})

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

function paint(c,s,t){
 const [x,y]=center(s.pos)
 const v={x,y,from:s.pos,face:'down',last:-1,hover:-1}
 if(s instanceof Venice)drawVenice(c,s,t,v)
 else draw(c,s,t,v)
}
const snapshot=s=>s instanceof Venice?JSON.stringify(s.save()):encodePassword(s)
const context=()=>pixelGrid(createCanvas(480,320),{willReadFrequently:true})
const frame=c=>Buffer.from(c.getImageData(0,0,480,320).data.buffer)
const failed=new Set()
function fail(room,i,why,c){
 if(failed.has(room))return
 failed.add(room)
 console.error(room,i,why)
 writeFileSync(dir+'/'+room+'-failed.png',c.canvas.toBuffer('image/png'))
}
const stats=new Map([...views].map(([room,s])=>[room,{before:snapshot(s),hash:createHash('sha256'),ms:0}]))
// One canvas carries the last room. The other starts transparent. Their
// pixels must agree no matter how many previous frames were omitted.
let carry,clean
for(let i=0;i<total;i++){
 // Native canvas buffers are released between event-loop turns. Keeping
 // the loop synchronous pins hundreds of frames during a minute-long scan.
 if(i%2===0){
  await setImmediate()
  carry=context();clean=context()
  carry.fillStyle='#ff00ff';carry.fillRect(0,0,480,320)
 }
 const t=i/fps
 for(const [room,s] of views){
  const row=stats.get(room)
  const start=performance.now()
  paint(carry,s,t)
  row.ms+=performance.now()-start
  clean.clearRect(0,0,480,320)
  paint(clean,s,t)
  const data=frame(clean)
  if(!frame(carry).equals(data))fail(room,i,'history-dependent pixels',carry)
  if(snapshot(s)!==row.before)fail(room,i,'simulation mutated by draw',clean)
  if(i===0)writeFileSync(dir+'/'+room+'.png',clean.canvas.toBuffer('image/png'))
  row.hash.update(data)
  gallery?.sample(room,data,clean.canvas)
 }
 if((i+1)%100===0)console.log(i+1,'samples per room,',Math.round(process.memoryUsage().rss/1048576),'MiB resident')
}
for(const [room,row] of stats)
 console.log(room.padEnd(14),(row.ms/total).toFixed(2).padStart(6),'ms',row.hash.digest('hex'))
console.log(views.size,'rooms,',total*views.size*2,'draws,',failed.size,'rooms with findings')
if(failed.size)process.exitCode=1
else if(gallery){
 const {out,changed}=gallery.finish()
 for(const {room,first} of changed)console.error(room,'first difference at sample',first+1)
 console.log('Review',out)
 if(changed.length)process.exitCode=1
}
