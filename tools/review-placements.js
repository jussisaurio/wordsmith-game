import {pixelGrid} from '../pixel-grid.js'
import {takeQuick,takeDiving} from './venice-route.js'
import {rooms,stock,hitPort} from '../venice-map.js'
import {createCanvas} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {drawVenice} from '../venice-view.js'
import {veniceWord} from '../venice-items.js'
import {draw,anchor,center} from '../town-view.js'
import {drawItem} from '../item-art.js'
import {Venice} from '../venice-engine.js'
import {placements,fixtures,gaps} from './placements.js'
import {playtestDOM} from '../playtest-dom.js'

const {document,OffscreenCanvas}=playtestDOM()
Object.assign(globalThis,{document,OffscreenCanvas})
const dir='.local-audit/placements'
mkdirSync(dir,{recursive:true})
const notes=JSON.parse(readFileSync('tools/placement-notes.json'))
const pickup=placements(),fixed=fixtures()
// The porter arrives before any visitor can inspect the statues.
const landing=fixed.find(row=>row.venice&&row.id==='rope')
if(landing)for(const row of pickup)if(row.venice&&row.room==='hall')row.s=landing.s
const problems=gaps([...pickup,...fixed],notes)
const html=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
function render({s,venice,room},motion={}){
 const scene=createCanvas(480,320),c=pixelGrid(scene)
 const v={x:240,y:272,from:127,last:0,face:'down',hover:-1,...motion}
 s.room=room;s.pos=v.from
 if(venice)drawVenice(c,s,1,v)
 else draw(c,s,1,v)
 return scene
}
function icons({word,parts,venice,key,s},file){
 const words=[word,...parts],strip=createCanvas(32*words.length,32),a=pixelGrid(strip)
 const sprites=words.map((name,j)=>{
  const icon=pixelGrid(createCanvas(32,32))
  if(venice)veniceWord(icon,name,0,s.v)
  else drawItem(icon,s,name)
  a.drawImage(icon.canvas,j*32,0)
  return Buffer.from(a.getImageData(j*32,0,32,32).data)
 })
 for(const [j,buf] of sprites.entries()){
  if(!buf.some(Boolean))problems.push('Blank icon: '+words[j])
  if(j&&buf.equals(sprites[0]))problems.push(key+' looks identical to '+words[j])
 }
 writeFileSync(dir+'/'+file+'-words.png',strip.toBuffer('image/png'))
 return `<img width="${words.length*96}" src="${file}-words.png">`
}
function installed(row,file,empty){
 return row.accepted.map((word,j)=>{
  const s=new Venice(row.s.save())
  const source=placements([s]).find(p=>p.word===word)
  if(source){
   s.room=source.room
   s.visit(source.n)
  }
  s.room=row.room
  const result=s.visit(row.n,s.world.held(word))
  const frame=render({...row,s}).toBuffer('image/png')
  if(!result.ok||s.tile(row.n)?.word!==word||frame.equals(empty))problems.push(row.key+' has no visible installation for '+word)
  writeFileSync(dir+'/'+file+'-'+j+'.png',frame)
  const removal=s.visit(row.n)
  if(!removal.ok||!s.world.held(word)||!render({...row,s}).toBuffer('image/png').equals(empty))
   problems.push(row.key+' does not return to its empty state')
  return `<p>${html(word)}</p><img src="${file}-${j}.png">`
 }).join('')
}
function equipment(row,file,initial){
 if(!row.venice||!(row.id==='secured'||row.id==='flag'||row.word===stock.pie||row.word===stock.glue||row.word===stock.heels))return ''
 let s=new Venice(row.s.save())
 const frames=[]
 let before=initial
 function show(label,motion){
  const frame=render({...row,s},motion).toBuffer('image/png')
  if(frame.equals(before))problems.push(row.key+' has no visible change for '+label)
  before=frame
  const path=file+'-state'+frames.length+'.png'
  writeFileSync(dir+'/'+path,frame)
  frames.push(`<p>${html(label)}</p><img src="${path}">`)
 }
 const {board,flag}=rooms.baths.sites
 s.room=row.room
 if(row.id==='secured'){
  s.room='baths'
  takeDiving(s)
  s.room=row.room
  s.visit(row.n,s.world.held('DIVING'))
  if(s.v.bell!=='DIVING BELL')problems.push('Diving bell not installed')
  show('DIVING BELL')
  if(!s.visit(row.n).ok||s.room!=='hall'||!s.visit(rooms.hall.sites.rope).ok||s.room!=='bridge')
   throw Error('Could not return from the Hall by signal cord')
  s.splitAt(row.n)
  if(s.v.bell!==stock.bell||!s.world.held('DIVING'))problems.push('Diving bell could not be separated')
  show(stock.bell)
 }else if(row.id==='flag'){
  if(s.visit(flag).outcome!=='ida')problems.push('Missing sisters’ race')
  show('Ida and Alba',{race:.56})
  s.travel('glassworks',67)
  takeQuick(s)
  s.travel('baths',88)
  s.visit(rooms.baths.sites.alba,s.world.held('QUICK'))
  if(s.visit(flag).outcome!=='ida')problems.push('Missing QUICK near miss')
  show('Close finish',{race:.56})
  s.travel('deck',127)
  s.splitAt(rooms.deck.sites.glue)
  s.travel('baths',88)
  s.visit(rooms.baths.sites.alba,s.world.held('SUPER'))
  const win=s.visit(flag)
  if(win.outcome!=='sisters')problems.push('Missing SUPER QUICK rematch')
  show('Rematch',{race:.56})
  show('Prize',{dialogue:win.dialogue,page:win.revealAt})
 }else{
  const [modifier,base]=s.lex.split(row.word)
  s.splitAt(row.n)
  if(s.tile(row.n)?.word!==base||!s.world.held(modifier))problems.push(row.key+' could not be separated')
  show(base)
  if(row.word===stock.pie||row.word===stock.glue)s.action('undo') // A new noun goes to the pack on joining.
  else s.visit(row.n,s.world.held(modifier))
  if(s.tile(row.n)?.word!==row.word)problems.push(row.key+' could not be restored')
  show(row.word)
  s.visit(row.n)
  if(s.tile(row.n)||!s.world.held(row.word))problems.push(row.key+' could not be removed')
  show('Removed')
 }
 return frames.join('')
}
function section(rows,group){
 const sheet=createCanvas(4*192,Math.ceil(rows.length/4)*144)
 const grid=sheet.getContext('2d')
 const cards=rows.map((row,i)=>{
  const {room,n,title,venice,word,parts,key,id}=row,file=group+i
  const scene=render(row),empty=scene.toBuffer('image/png')
  const [x,y]=venice?center(n):anchor(room,n)
  if(venice&&hitPort(room,x,y,index=>row.s.tile(index),row.s.v)!==n)problems.push(key+' misses its tile centre')
  const dx=i%4*192,dy=Math.floor(i/4)*144
  grid.drawImage(scene,Math.max(0,Math.min(x-96,288)),Math.max(0,Math.min(y-60,200)),192,120,dx,dy,192,120)
  grid.fillStyle='#192334';grid.fillRect(dx,dy+120,192,24)
  grid.fillStyle='white';grid.fillText(String(i+1)+' · '+title,dx+8,dy+136)
  writeFileSync(dir+'/'+file+'.png',empty)
  return `<article><h2>${i+1} · ${html(title)}</h2><img src="${file}.png">
  <details><summary>Inspect at ${n%15}, ${Math.floor(n/15)}</summary>
  <h3>${html(word)} ${parts.length?'→ '+html(parts.join(' + ')):''}</h3>
  ${id?installed(row,file,empty):icons(row,file)}${equipment(row,file,empty)}
  <details><summary>Check rationale</summary><p>${html(notes[key]||'Pending')}</p><code>${html(key)}</code></details></details></article>`
 })
 writeFileSync(dir+'/'+group+'.png',sheet.toBuffer('image/png'))
 return '<main>'+cards.join('')+'</main>'
}
// Whole compositions first, including rooms without pickups.
function streets(){
 const sheet=createCanvas(960,320*Math.ceil(Object.keys(rooms).length/2)),ctx=sheet.getContext('2d')
 const cards=Object.keys(rooms).map((room,i)=>{
  const s=new Venice(room==='hall'?landing.s.save():undefined)
  s.room=room
  const from=[127,97,67,88,76,...Array.from({length:150},(_,i)=>i)].find(n=>s.walkable(n))
  const [x,y]=center(from),frame=render({room,s,venice:true},{from,x,y})
  ctx.drawImage(frame,i%2*480,Math.floor(i/2)*320)
  writeFileSync(dir+'/room-'+i+'.png',frame.toBuffer('image/png'))
  return '<img src="room-'+i+'.png">'
 })
 writeFileSync(dir+'/streets.png',sheet.toBuffer('image/png'))
 return '<main>'+cards.join('')+'</main>'
}
writeFileSync(dir+'/index.html',`<!doctype html><meta charset=utf-8><title>Placement review</title>
<style>body{background:#192334;color:#ffe9bb;font:16px system-ui;max-width:1040px;margin:auto}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(480px,1fr));gap:24px}img{image-rendering:pixelated;max-width:100%}summary{cursor:pointer;padding:10px 0;color:#83ebdf}</style>
<h1>Street view</h1><p>Where are you? Where can you go? Who lives here?</p>${streets()}
<h1>Fixed interactions</h1><p>What could you do here? Look for the contact point, then compare installed states. Does the equipment visibly connect?</p>
${section(fixed,'fixtures')}
<h1>Pickup review</h1><p>What is here, who uses it and why here? Name it before revealing the item. Would a shorter name mean the same thing? Can you tell the split pieces apart? Check the rationale last.</p>
${section(pickup,'contact')}`)
console.log(pickup.length+' starting objects and '+fixed.length+' fixed interactions · '+dir+'/index.html')
for(const problem of problems)console.error(problem)
if(problems.length)process.exitCode=1
