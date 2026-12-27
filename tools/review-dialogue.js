import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {firstContacts,evidenceComplete} from './review-contact.js'
import {decodePassword} from '../password.js'
import {profileFor,reviewStatus} from './review-cast.js'

const [command='status',arg='',...rest]=process.argv.slice(2)
const root='.local-audit/dialogue'
if(command==='build')execFileSync(process.execPath,['tools/dialogue-audit.js','--check','--capture'],{stdio:'inherit'})
if(!existsSync(root+'/queue.json'))throw Error('Run npm run review:dialogue -- build first')
const {queue,missed}=JSON.parse(readFileSync(root+'/queue.json'))
const file=c=>root+'/verdicts/'+c.key+'.json'
const verdict=c=>existsSync(file(c))?JSON.parse(readFileSync(file(c))):null
const history=new Map()
function readHistory(code){
 if(!history.has(code))history.set(code,{conversations:decodePassword(code).conversations})
 return history.get(code)
}
for(const c of queue){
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
 return state==='pass'&&!evidenceComplete(c,result.contacts)?'contact':state
}
const cards=queue.filter(c=>!arg||arg.split(',').includes(c.id)||arg===status(c)||c.key.startsWith(arg))
if(!cards.length)throw Error('No matching cards')
const save=(card,verdict,reviewer,note,contacts={})=>{
 if(verdict==='pass'&&!evidenceComplete(card,contacts))throw Error('Missing contact evidence for '+card.key+' '+JSON.stringify(card.contacts))
 if(!['pass','issue','blocked'].includes(verdict)||!reviewer||!note?.trim())throw Error('Need pass/issue/blocked, reviewer and evidence')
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
  if(shot)ctx.drawImage(await loadImage(root+'/frames/'+shot+'.png'),x,y,w,160)
  ctx.fillStyle='#eee';ctx.fillRect(x,y+160,w,25);ctx.fillStyle='#111';ctx.font='14px sans-serif'
  ctx.fillText(c.key.slice(0,8)+' '+c.id+' '+c.room,x+2,y+177)
 }
 const path=root+'/sheet-'+arg.replace(/[^a-z0-9]/gi,'-')+'.png'
 writeFileSync(path,canvas.toBuffer('image/png'))
 console.log(path)
}else if(command==='list'||command==='show'){
 for(const c of cards){
  console.log(c.key.slice(0,8),status(c),c.room,c.id,c.examples[0].route.split(' → ').at(-1),c.lines.join(' / '),c.choices?.join('|')??'',c.exchange??'',c.contacts.map(r=>r.action).join('|'))
  if(command==='show')console.log(JSON.stringify({card:c,review:verdict(c)},null,2))
 }
}else if(!['status','build','report'].includes(command))throw Error('Unknown command')
console.log(cards.length+' cards',Object.fromEntries(Object.entries(Object.groupBy(cards,status)).map(([k,a])=>[k,a.length])),missed.length+' failed routes')
if(command==='build'||command==='report'){
 const template=readFileSync(new URL('./review-page.html',import.meta.url),'utf8')
 const data=queue.map(c=>({...c,status:status(c),review:verdict(c)}))
 writeFileSync(root+'/index.html',template.replace('QUEUE_DATA',()=>JSON.stringify(data).replaceAll('<','\\u003c')))
 console.log(root+'/index.html')
}
