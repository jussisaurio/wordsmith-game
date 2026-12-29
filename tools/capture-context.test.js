import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {makeRecording} from './record-route.js'
import {scenes} from '../venice-lines.js'
import {durations} from '../venice-film.js'
import {labels,rooms} from '../venice-map.js'
import {shipRoute,veniceScripts} from './venice-dialogue.js'
import {contextRevision,readRoute} from './review-context.js'

test('fresh ship replay watches the entire wreck and advances every page before exploring',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'context-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const history=join(dir,'wordsmith-ship.json')
 writeFileSync(history,'["unrelated session"]')
 execFileSync(process.execPath,['tools/capture-context.js','ship',dir],
  {env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 assert.equal(readFileSync(history,'utf8'),'["unrelated session"]')
 const {frames,sheets,revision}=JSON.parse(readFileSync(join(dir,'manifest.json')))
 assert.equal(revision,contextRevision())
 const route=shipRoute(),find=readRoute(route,revision,path=>readFileSync(join(dir,path.split('/').at(-1))))
 const replay=await makeRecording(route,revision,path=>readFileSync(join(dir,path.split('/').at(-1))))
 assert.equal(replay.frames.length,frames.length)
 assert.deepEqual(replay.frames.map(f=>f.line),frames.map(f=>f.line))
 assert.equal((await loadImage(replay.images[0])).height,320)
 const covered=veniceScripts().filter(({card})=>find(card))
 assert.deepEqual(covered.map(({card})=>card.script),route.pages.map(page=>page.script))
 assert.equal(find(covered.at(-1).card).timeline.length,frames.length-1)
 for(const [index,f] of frames.entries()){
  assert.ok(!index||f.ms>frames[index-1].ms)
  assert.equal(f.sheet,sheets[Math.floor(index/9)])
  assert.equal(f.hash,createHash('sha256').update(readFileSync(join(dir,f.file))).digest('hex'))
 }
 for(const sheet of sheets)assert.equal((await loadImage(join(dir,sheet))).width,1464)
 // The frame above the captions must match a standalone player screenshot.
 const path=execFileSync(process.execPath,['playtest.js','reference','--state=ship'],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}}).split('\n')[0]
 async function scenePixels(file){
  const image=await loadImage(file)
  const c=createCanvas(480,320).getContext('2d')
  c.imageSmoothingEnabled=false
  c.drawImage(image,0,0,image.width,image.width*2/3,0,0,480,320)
  return createHash('sha256').update(c.getImageData(0,0,480,320).data).digest('hex')
 }
 assert.equal(await scenePixels(join(dir,frames[0].file)),await scenePixels(path))
 const voyage=frames.filter(f=>f.scene==='Train journey')
 assert.equal(voyage[0],frames[0])
 assert.ok(voyage.some(f=>!f.line))
 assert.ok(new Set(voyage.filter(f=>f.line).map(f=>f.line)).size>=2)
 const wreck=frames.filter(f=>f.scene==='wreck')
 assert.equal(frames[voyage.length],wreck[0])
 assert.ok(wreck.at(-1).ms-wreck[0].ms>=durations.wreck*1000-800)
 const events=frames.slice(voyage.length+wreck.length)
 const pages=(room,lines)=>lines.map(([id,line])=>[rooms[room].name,labels[id],line])
 assert.deepEqual(events.map(f=>[f.scene,f.speaker,f.line]),[
  ...pages('quay',scenes.arrival),
  [rooms.quay.name,'',''],
  ...pages('palace',scenes.honour),
  [rooms.palace.name,'','']
 ])
 assert.equal(events[scenes.arrival.length].action,'S')
})
