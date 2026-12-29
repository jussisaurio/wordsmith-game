import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {timeline,validate} from '../lab/trace.js'
import {contextRevision,readRoute} from './review-context.js'
import {shipRoute} from './venice-dialogue.js'
import {capturedRoutes,voyage} from './voyage.js'

// Convert existing UI evidence only after checking actions, text and pixels.
export async function makeRecording(plan,revision,read=readFileSync){
 readRoute(plan,revision,read)
 const base='.local-audit/context/'+plan.route
 const {frames}=JSON.parse(read(join(base,'manifest.json')))
 const tape=timeline('ship')
 const canvas=createCanvas(480,320),ctx=canvas.getContext('2d')
 for(const f of frames){
  const image=await loadImage(read(join(base,f.file)))
  ctx.clearRect(0,0,480,320)
  ctx.drawImage(image,0,0)
  const points=[]
  for(const command of f.commands??[]){
   const match=/^(?:click|right) (\d+) (\d+)$/.exec(command)
   if(match)points.push(match.slice(1).map(n=>Math.floor(+n/2)))
  }
  const action=f.action??(f.kind==='film'?'Film':f.speaker||f.scene)
  const frame={kind:f.action?'input':f.kind==='film'?'film':'change',ms:f.ms,action,
   scene:f.scene,speaker:f.speaker,line:f.line,pack:f.pack,points,status:f.controls,device:'Recorded route · '+plan.route}
  if(!tape.append(frame,canvas.toDataURL()))throw Error('Recording limit reached for '+plan.route)
 }
 return validate(tape.data)
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const names=process.argv.slice(2)
 const revision=contextRevision(),dir='.local-audit/recordings'
 mkdirSync(dir,{recursive:true})
 for(const name of names.length?names:capturedRoutes){
  const tape=await makeRecording(name==='ship'?shipRoute():voyage(name),revision)
  const output=join(dir,name+'.json')
  writeFileSync(output,JSON.stringify(tape))
  console.log(output,tape.frames.length,'frames')
 }
}
