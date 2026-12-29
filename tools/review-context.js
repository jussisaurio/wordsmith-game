import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {dirname,join} from 'node:path'
import {parseSync} from 'vite'

// Include presentation, inputs and sound, even when the script is unchanged.
export function contextRevision(read=readFileSync){
 const seen=new Set(),hash=createHash('sha256')
 function visit(name){
  if(seen.has(name))return
  seen.add(name)
  const data=read(name)
  hash.update(name).update(data)
  if(!name.endsWith('.js'))return
  const {program,errors}=parseSync(name,data.toString())
  if(errors.length)throw Error('Cannot inspect '+name+': '+errors[0].message)
  for(const node of program.body){
   const path=node.source?.value
   if(path?.startsWith('.'))visit(join(dirname(name),path))
  }
 }
 for(const file of ['index.html','main.js','town.css','marigold.ttf','playtest.js','tools/capture-context.js','town.js','town-music.js','studio/render.js','music/peaceful-village.mp3','venice-briefs.js'])visit(file)
 return hash.digest('hex').slice(0,20)
}

// A route is continuous only if the incoming shots precede the spoken
// pages. Do not recover a missing first page from a later repeat.
export function matchRoute(frames,leadIn,pages){
 const first=frames.findIndex(f=>f.kind==='dialogue')
 const opening=frames.slice(0,first)
 const scenes=opening.map(f=>f.scene).filter((scene,i)=>!i||scene!==opening[i-1].scene)
 if(JSON.stringify(scenes)!==JSON.stringify(leadIn)||opening.some(f=>f.kind!=='film')||
    leadIn.some(scene=>opening.filter(f=>f.scene===scene).length<2))
  throw Error('Missing incoming shots in sequence')
 let next=first
 const observed=new Map()
 for(const [index,page] of pages.entries()){
  if(page.via){
   const room=frames[next++]
   if(room?.kind!=='room'||room.scene!==pages[index-1].scene||room.action!==page.via)
    throw Error('Missing approach to '+page.script)
  }
  const frame=frames[next++]
  if(frame?.kind!=='dialogue'||frame.scene!==page.scene||frame.speaker!==page.speaker||frame.line!==page.line)
   throw Error('Missing or reordered page '+page.script)
  const indices=observed.get(page.script)??[]
  indices.push(next-1)
  observed.set(page.script,indices)
 }
 if(!pages.length||frames.length!==next+1||
    frames[next].kind!=='room'||frames[next].scene!==pages.at(-1).scene)
  throw Error('Incomplete route or unregistered speech')
 return card=>{
  const indices=observed.get(card.script)
  if(indices?.length!==card.lines.length||indices.some((n,i)=>
   frames[n].speaker!==card.speaker||frames[n].line!==card.lines[i]))return
  return {indices,timeline:frames.slice(0,indices.at(-1)+1)}
 }
}

export function readRoute(plan,revision,read=readFileSync){
 const {route,leadIn,pages,state=route}=plan
 const root='.local-audit/context/'+route+'/'
 const manifest=JSON.parse(read(root+'manifest.json'))
 if(manifest.route!==route||manifest.state!==state||manifest.revision!==revision)
  throw Error('Capture is from a different route or build')
 for(const [i,f] of manifest.frames.entries()){
  if(!Number.isFinite(f.ms)||f.ms<0||i&&f.ms<=manifest.frames[i-1].ms||
     f.file!=='frame-'+String(i+1).padStart(2,'0')+'.png')throw Error('Invalid capture frame '+i)
  const data=read(root+f.file)
  if(createHash('sha256').update(data).digest('hex')!==f.hash)throw Error('Changed PNG '+f.file)
 }
 const lookup=plan.match?plan.match(manifest.frames,plan):matchRoute(manifest.frames,leadIn,pages)
 const token=createHash('sha256').update(JSON.stringify(manifest)).digest('hex').slice(0,20)
 return card=>{
  const found=lookup(card)
  return found&&{route,state,token,...found}
 }
}
