import {overscan} from './overscan.js'
import {createCanvas} from '@napi-rs/canvas'
import {createHash} from 'node:crypto'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {results} from '../town-results.js'
import {stationWords} from '../gramophone.js'
import {start} from '../town-engine.js'
import {drawItem} from '../item-art.js'
import {veniceWord} from '../venice-items.js'
import {parse,plainAdjective} from '../venice-words.js'
import {synonym} from '../venice-synonyms.js'
import {auditVeniceWords} from './venice-audit.js'
import {pixelGrid} from '../pixel-grid.js'
import {thumbnail} from '../pixel-icon.js'
import {playtestDOM} from '../playtest-dom.js'

const {document,OffscreenCanvas}=playtestDOM()
Object.assign(globalThis,{document,OffscreenCanvas})
const dir='.local-audit/sprites'
mkdirSync(dir,{recursive:true})
const all=process.argv.includes('--all')
const {words,failures}=auditVeniceWords()
if(failures.length)throw Error('Broken word graph '+JSON.stringify(failures[0]))
const forms=new Map()
for(const word of words){
 const {base,traits}=parse(word)
 const key=[base,...traits.sort()].join(':')
 if(!forms.has(key))forms.set(key,{word,base,depth:traits.length})
}
const state=start()
const chapters=[
 ['Marigold',results.map(word=>({word,base:word})),(c,w)=>drawItem(c,state,w)],
 ['Junction',[...new Set(stationWords)].map(word=>({word,base:word})),(c,w)=>drawItem(c,state,w)],
 ['Venice',[...forms.values()].sort((a,b)=>a.depth-b.depth||a.base.localeCompare(b.base)||a.word.localeCompare(b.word)),veniceWord]
]
// Compare static rack art. Group distinct nouns separately from variants of the
// same noun. Equal art can be intentional, so only missing pixels fail the run.
const digest=data=>createHash('sha256').update(data).digest('hex')
const entries=[],alerts=[],blank=[]
let count=0
const rootHash=createHash('sha256')
let source,compact,sheet,probe
const cropped=[]
const perPage=16*32
function saveSheet(n){
 writeFileSync(dir+'/page-'+Math.floor(n/perPage)+'.png',sheet.toBuffer('image/png'))
}
function render(word,paint){
 source.clearRect(0,0,32,32)
 source.save()
 paint(source,word,0)
 source.restore()
 thumbnail(source,compact)
}
function include(entry){
 const n=entries.length,x=n%16*48,y=Math.floor(n%perPage/16)*32
 if(n%perPage===0)sheet=createCanvas(16*48,32*32)
 const c=sheet.getContext('2d')
 c.drawImage(source.canvas,x,y)
 c.drawImage(compact.canvas,x+32,y)
 entry.id=n
 entries.push(entry)
 if(n%perPage===perPage-1)saveSheet(n)
}
function record(chapter,row,paint){
 const {word,base}=row
 if(count++%500===0){
  probe=overscan(32,32)
  source=pixelGrid(createCanvas(32,32))
  compact=createCanvas(16,16).getContext('2d')
 }
 render(word,paint)
 const hashes=[source,compact].map((ctx,i)=>{
  const size=i?16:32
  const pixels=ctx.getImageData(0,0,size,size).data
  if(!pixels.some((v,j)=>j%4===3&&v))blank.push({chapter,word,size})
  const hash=digest(pixels)
  rootHash.update([chapter,word,size,hash].join('/'))
  return hash
 })
 const entry={chapter,base,word}
 const crop=probe(c=>paint(c,word,0))
 if(crop.lost){
  entry.crop=crop
  cropped.push({chapter,word,...crop})
 }
 if(!row.depth||row.depth===1||crop.lost)include(entry)
 return {hashes,entry}
}
for(const [chapter,rows,paint] of chapters){
 state.room=chapter==='Junction'?'station':'mill'
 const groups=[new Map(),new Map()]
 const startCount=count
 for(const row of rows){
  if(row.depth>1&&!all)continue
  const {hashes,entry}=record(chapter,row,paint)
  hashes.forEach((hash,i)=>{
   const group=groups[i].get(hash)
   if(group)group.push(entry)
   else groups[i].set(hash,[entry])
  })
 }
 console.log(chapter,count-startCount,'icons')
 for(const [i,map] of groups.entries())for(const group of map.values()){
  if(group.length<2)continue
  const bases=new Set(group.map(row=>row.base))
  if(bases.size===1)continue
  const size=i?16:32
  const [a,b]=[...bases]
  const known=chapter==='Venice'&&bases.size===2&&synonym(plainAdjective(a))===plainAdjective(b)
  alerts.push({chapter,size,known,words:group.map(row=>row.word)})
  for(const entry of group){
   if(entry.id===undefined){
    if(known)continue
    render(entry.word,paint)
    include(entry)
   }
   entry['same'+size]=group.filter(r=>entry.base!==r.base).map(r=>r.word)
   if(!known)entry.inspect=true
  }
 }
}
if(entries.length%perPage)saveSheet(entries.length-1)
const hash=rootHash.digest('hex')
const report={count,hash,blank,alerts,cropped}
console.log(cropped.length,'sprites paint outside the inventory tile')
console.log(alerts.filter(a=>!a.known).length,'groups outside the synonym dictionary')
writeFileSync(dir+'/report.json',JSON.stringify(report,null,2))
const page=readFileSync('tools/sprite-gallery.html','utf8')
writeFileSync(dir+'/index.html',page.replace('/*DATA*/',()=>JSON.stringify(entries).replaceAll('<','\\u003c')))
console.log(entries.length,'gallery entries ·',blank.length,'blank images ·',alerts.length,'distinct-noun groups to inspect')
console.log(hash,dir+'/index.html')
if(blank.length||cropped.length)process.exitCode=1
