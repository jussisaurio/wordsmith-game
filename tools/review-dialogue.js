import {scenes,sourcePage} from '../venice-lines.js'
import {briefs} from '../venice-briefs.js'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {firstContacts,evidenceComplete} from './review-contact.js'
import {contextRevision,readRoute} from './review-context.js'
import {sceneIndex} from './scene-index.js'
import {book} from '../dialogue.js'
import {voyage,capturedRoutes} from './voyage.js'
import {gapNotes} from './venice-gaps.js'
import {shipRoute} from './venice-dialogue.js'
import {decodePassword} from '../password.js'
import {profileFor,reviewStatus} from './review-cast.js'

const [command='status',arg='',...rest]=process.argv.slice(2)
const root='.local-audit/dialogue'
const revision=contextRevision(),routes=capturedRoutes.map(name=>name==='ship'?shipRoute():voyage(name))
if(command==='build'){
 for(const plan of routes){
  // Reuse only a complete replay with matching PNGs, code and UI actions.
  try{readRoute(plan,revision);continue}catch{}
  execFileSync(process.execPath,['tools/capture-context.js',plan.route],{stdio:'inherit'})
  readRoute(plan,revision)
 }
 if(contextRevision()!==revision)throw Error('Game changed while capturing. Run the review build again.')
 execFileSync(process.execPath,['tools/dialogue-audit.js','--check','--capture'],{stdio:'inherit'})
}
if(!existsSync(root+'/queue.json'))throw Error('Run npm run review:dialogue -- build first')
const {queue,missed}=JSON.parse(readFileSync(root+'/queue.json'))
const file=c=>root+'/verdicts/'+c.key+'.json'
const verdict=c=>existsSync(file(c))?JSON.parse(readFileSync(file(c))):null
const history=new Map()
function readHistory(code){
 if(!history.has(code))history.set(code,{conversations:decodePassword(code).conversations})
 return history.get(code)
}
const registered=new Map()
for(const route of routes){
 let lookup,problem
 try{lookup=readRoute(route,revision)}
 catch(error){
  problem=error.message
  console.error('Missing context for '+route.route+' · '+problem+' · run npm run review:dialogue -- build')
 }
 for(const {script} of route.pages){
  if(!registered.has(script))registered.set(script,{name:route.route,lookup,problem})
 }
}
const gaps=gapNotes(queue.filter(c=>c.script&&!registered.has(c.script)&&c.examples[0].veniceRevision===revision).map(c=>c.script))
for(const c of queue){
 if(c.script){
  const [name,turn]=c.script.split('.'),brief=briefs[name]
  if(brief){
   const page=Number(turn)-1,scene=scenes[name],index=sourcePage(scene,page)
   const beat=brief.beats[index]
   const original=sourcePage(scene,page-1)!==index&&beat?.speaker===c.id
   c.situation={before:brief.before,pressure:brief.pressure,...original?beat:{needsBrief:true},after:brief.after}
  }
  const evidence=registered.get(c.script)
  if(evidence)c.route=evidence.name
  if(c.examples[0].veniceRevision!==revision)c.missing='Rebuild the queue for this version'
  else if(!c.route)c.missing=gaps.get(c.script)??'Script only. No registered replay for this branch.'
  else if(!(c.context=evidence.lookup?.(c)))c.missing=evidence.problem??'Route does not match this page'
  else c.examples[0].route=c.route+' → '+c.script
 }
 c.profile=profileFor(c)
 c.contacts=firstContacts(c,readHistory)
}
// Preserve pre-brief verdicts once without rewriting review history.
const legacy=root+'/initial-profiles.json'
if(command==='build'&&!existsSync(legacy))
 writeFileSync(legacy,JSON.stringify(Object.fromEntries(queue.filter(c=>existsSync(file(c))).map(c=>[c.key,c.profile]))))
const baseline=existsSync(legacy)?JSON.parse(readFileSync(legacy)):{}
const status=c=>{
 const result=verdict(c),state=reviewStatus(c,result,baseline[c.key])
 if(c.missing&&state!=='issue'&&state!=='blocked')return 'missing-context'
 if(state==='pass'&&!evidenceComplete(c,result.contacts))return c.script?'context-required':'contact'
 return state
}
const absent=[...registered.keys()].filter(script=>!queue.some(c=>c.script===script))
if(absent.length){
 console.error('Rebuild required. Missing registered pages',absent)
 process.exitCode=1
}
const cards=queue.filter(c=>!arg||(arg==='cutscene'&&c.film)||c.route===arg||c.room===arg||arg.split(',').includes(c.id)||arg===status(c)||c.key.startsWith(arg))
if(!cards.length)throw Error('No matching cards')
const save=(card,verdict,reviewer,note,contacts={})=>{
 if(verdict==='pass'&&card.missing)throw Error(card.missing)
 if(verdict==='pass'&&!evidenceComplete(card,contacts))throw Error('Missing contact evidence for '+card.key+' '+JSON.stringify(card.contacts))
 if(!['pass','issue','blocked'].includes(verdict)||!reviewer?.trim()||!note?.trim())throw Error('Need pass/issue/blocked, reviewer and evidence')
 if(card.source&&verdict==='pass')throw Error('Unobserved branch')
 mkdirSync(root+'/verdicts',{recursive:true})
 writeFileSync(file(card),JSON.stringify({revision:card.revision,profile:card.profile,contacts,reviewer,verdict,note,date:new Date().toISOString()}))
}
if(command==='batch'){
 for(const [key,row] of Object.entries(JSON.parse(readFileSync(0,'utf8')))){
  const matches=cards.filter(c=>c.key.startsWith(key))
  if(matches.length!==1)throw Error('Invalid card '+key)
  save(matches[0],row.verdict,row.reviewer,row.note,row.contacts)
 }
}else if(command==='mark'){
 if(cards.length!==1)throw Error('Use one unique key')
 save(cards[0],...rest.slice(0,3),rest[3]?JSON.parse(rest[3]):{})
}else if(command==='sheet'){
 const cols=4,w=240,h=185
 const canvas=createCanvas(w*cols,Math.ceil(cards.length/cols)*h),ctx=canvas.getContext('2d')
 for(const [i,c] of cards.entries()){
  const x=i%cols*w,y=Math.floor(i/cols)*h
  const shot=c.examples[0].frames.at(-1)
  if(c.context)ctx.drawImage(await loadImage(root+'/../context/'+c.route+'/'+c.context.timeline.at(-1).file),x,y,w,160)
  if(shot)ctx.drawImage(await loadImage(root+'/frames/'+shot+'.png'),x,y,w,160)
  ctx.fillStyle='#eee';ctx.fillRect(x,y+160,w,25);ctx.fillStyle='#111';ctx.font='14px sans-serif'
  ctx.fillText(c.key.slice(0,8)+' '+c.id+' '+c.room,x+2,y+177)
 }
 const path=root+'/sheet-'+arg.replace(/[^a-z0-9]/gi,'-')+'.png'
 writeFileSync(path,canvas.toBuffer('image/png'))
 console.log(path)
}else if(command==='list'||command==='show'){
 for(const c of cards){
  console.log(c.key.slice(0,8),status(c),c.route??'',c.room,c.id,c.examples[0].route.split(' → ').at(-1),c.lines.map((line,i)=>c.actors?c.actors[i].speaker+' — '+line:line).join(' / '),c.choices?.join('|')??'',c.exchange??'',c.contacts.map(r=>r.action).join('|'))
  if(command==='list'&&c.missing)console.log('  '+c.missing)
  if(command==='show')console.log(JSON.stringify({card:c,review:verdict(c)},null,2))
 }
}else if(command==='check'){
 if(missed.length||cards.some(c=>status(c)!=='pass'))process.exitCode=1
}else if(!['status','build','report'].includes(command))throw Error('Unknown command')
console.log(cards.length+' cards',Object.fromEntries(Object.entries(Object.groupBy(cards,status)).map(([k,a])=>[k,a.length])),missed.length+' failed routes')
if(command==='build'||command==='report'){
 const template=readFileSync(new URL('./review-page.html',import.meta.url),'utf8')
 const {links,entries,timelines}=sceneIndex(book,queue)
 const replays={}
 const cards=queue.map(c=>{
  let context
  if(c.context){
   const {timeline,...reference}=c.context
   if((replays[c.route]?.length??0)<timeline.length)replays[c.route]=timeline
   context={...reference,length:timeline.length}
  }
  return {...c,context,edits:links[c.key],status:status(c),review:verdict(c)}
 })
 const data={cards,replays}
 if(command==='build')writeFileSync(root+'/editor.json',JSON.stringify({revision,entries,timelines}))
 writeFileSync(root+'/index.html',template.replace('QUEUE_DATA',()=>JSON.stringify(data).replaceAll('<','\\u003c')))
 console.log(root+'/index.html')
}
