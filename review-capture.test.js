import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {contextRevision} from './tools/review-context.js'

test('Venice script verdicts reopen for shared art and voyage changes',()=>{
 const files=new Map()
 const baseline=contextRevision(name=>{
  assert.ok(!files.has(name),'duplicate dependency '+name)
  files.set(name,readFileSync(name,'utf8'))
  return files.get(name)
 })
 const changed=file=>contextRevision(name=>files.get(name)+(file===name?'\n// changed':''))
 for(const name of ['marigold.ttf','tools/venice-visits.js','tools/capture-context.js','playtest-dom.js','venice-accidents.js','venice-birthday.js','venice-people.js','works-art.js','venice-lines.js','steamer-art.js','chapter-ui.js','town-foley.js','studio/render.js','studio/ferry.json','instruments.js','venice-briefs.js','venice-sound.js','town.css','music/peaceful-village.mp3'])
  assert.notEqual(changed(name),baseline,name)
 assert.equal(changed('review-capture.test.js'),baseline)
})

import {createHash} from 'node:crypto'
import {matchRoute,readRoute} from './tools/review-context.js'
import {firstContacts,evidenceComplete} from './tools/review-contact.js'

const leadIn=['trip','crash']
const pages=['Look!','Look!'].map((line,i)=>({speaker:'Pilot',line,scene:'dock',script:'welcome.'+(i+1)}))
const frames=[
 ...leadIn.flatMap(scene=>[{kind:'film',scene},{kind:'film',scene}]),
 ...pages.map(({script,...page})=>({kind:'dialogue',...page})),{kind:'room',scene:'dock'}
]
const card={speaker:'Pilot',script:'welcome.2',lines:['Look!']}

test('repeated lines retain the actual preceding shots and pages, never future pages',()=>{
 const lookup=matchRoute(frames,leadIn,pages)
 assert.deepEqual(lookup({...card,script:'welcome.1'}).timeline,frames.slice(0,5))
 assert.deepEqual(lookup(card).timeline,frames.slice(0,6))
 assert.equal(lookup({...card,script:'another.1'}),undefined)
 assert.equal(lookup({...card,lines:['Something else']}),undefined)
 for(const i of [0,2,4,5,6])assert.throws(()=>matchRoute(frames.toSpliced(i,1),leadIn,pages))
 assert.throws(()=>matchRoute(frames,leadIn.toReversed(),pages))
 assert.throws(()=>matchRoute(frames,leadIn,[{...pages[0],speaker:'Visitor'},pages[1]]))
})

test('contextual signoff requires current images and live observations in addition to the script',()=>{
 const route={route:'trip',leadIn,pages}
 const png=Buffer.from('test image')
 const hash=createHash('sha256').update(png).digest('hex')
 const manifest={route:'trip',state:'trip',revision:'a',frames:frames.map((f,i)=>({...f,file:'frame-0'+(i+1)+'.png',ms:i*100,hash}))}
 const read=path=>path.endsWith('.json')?JSON.stringify(manifest):png
 assert.throws(()=>readRoute(route,'new',read),/different/)
 const context=readRoute(route,'a',read)(card)
 const reviewed={...card,contacts:firstContacts(card),context}
 const row={source:'On deck',cause:'Splash',inference:'Trouble',risk:'Unclear danger',
  voice:'Brief orders',feeling:'Frightened',aim:'Find the others',plain:'Who is missing?',continuity:'Landed after the crash',motion:'Water rose',audio:'Splash before cry',token:context.token}
 const signed=(c,r)=>evidenceComplete(c,{[card.script]:r})
 assert.ok(signed(reviewed,row))
 for(const k of Object.keys(row))assert.ok(!signed(reviewed,{...row,[k]:' '}),k)
 assert.ok(!signed({...reviewed,context:null},row))
 manifest.frames[0].line='A different journey'
 assert.ok(!signed({...reviewed,context:readRoute(route,'a',read)(card)},row))
 manifest.frames[1].hash='overwritten'
 assert.throws(()=>readRoute(route,'a',read),/Changed PNG/)
})

test('encounter plans cover every turn in order with knowledge, affect and intent',async()=>{
 const {validateEncounters}=await import('./tools/scene-briefs.js')
 const {scenes}=await import('./venice-lines.js')
 const {briefs}=await import('./venice-briefs.js')
 validateEncounters(scenes)
 for(const key of ['knows','feels','wants','speaker']){
  const plans=structuredClone(briefs)
  delete plans.arrival.beats[0][key]
  assert.throws(()=>validateEncounters(scenes,plans),new RegExp(key))
 }
 assert.throws(()=>validateEncounters({...scenes,extra:[['pilot','Hello']]}),/extra/)
 assert.throws(()=>validateEncounters({...scenes,arrival:scenes.arrival.toReversed()}),/expected/)
})
