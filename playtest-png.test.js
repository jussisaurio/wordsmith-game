import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'

test('offline PNG shows conversation, world feedback and film below the clickable scene',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'cold-png-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 async function screenshot(id,...actions){
  const [path,...lines]=execFileSync(process.execPath,['playtest.js',id,...actions],
   {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}}).trimEnd().split('\n')
  const image=await loadImage(path)
  assert.equal(image.width,960)
  const ctx=createCanvas(image.width,image.height).getContext('2d')
  ctx.drawImage(image,0,0)
  // Count distinct bands of lettering beneath the map, independent of font metrics.
  const pixels=ctx.getImageData(0,640,960,image.height-640).data
  let bands=0,last=-10
  for(let y=0;y<image.height-640;y++){
   for(let x=0;x<960;x++){
    if(pixels[(y*960+x)*4]<200)continue
    if(y-last>5)bands++
    last=y
    break
   }
  }
  return {bands,text:lines.join('\n')}
 }
 const intro=await screenshot('mill','Play')
 assert.match(intro.text,/Miller — .+\nControls: Next/)
 assert.equal(intro.bands,2)
 const room=await screenshot('mill','skip','click 216 329','right WHEELBARROW')
 assert.match(room.text,/WHEEL +\+ +BARROW\n.+\nControls:/)
 assert.ok(room.bands>=3)
 const film=await screenshot('film','--state=wedding','begin')
 assert.match(film.text,/Pip .+\nControls: Next/)
 assert.equal(film.bands,2)
})

test('painting at command boundaries preserves tow hit testing, film frames and pack reports',t=>{
 const dir=mkdtempSync(join(tmpdir(),'cold-paint-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 function capture(name,actions,paint,fps=10){
  const env={...process.env,TMPDIR:dir,TMP:dir,TEMP:dir,WORDSMITH_PAINT_ALL:paint,WORDSMITH_FPS:String(fps)}
  const run=(...inputs)=>execFileSync(process.execPath,['playtest.js',name+paint+'-'+fps,...inputs],{encoding:'utf8',env})
  const [path,...lines]=run(...actions).split('\n')
  return {text:lines.join('\n'),png:readFileSync(path),report:JSON.parse(run('--report'))}
 }
 for(const [name,actions,expected] of [
  ['tow',['--state=delivery','click 416 352','click 472 352'],/\*WHEELBARROW/],
  ['film',['--state=wedding','begin','wait 3.2'],/Groom /]
 ]){
  const fast=capture(name,actions,'0'),full=capture(name,actions,'1')
  assert.match(fast.text,expected)
  assert.equal(fast.text,full.text)
  assert.ok(fast.png.equals(full.png),name+' PNG differed')
  assert.deepEqual(fast.report,full.report)
  assert.ok(!('fullRefusals' in fast.report))
  // Pose timestamps may move by a frame. Commands should reach the same
  // dialogue, hand, transport, world and control state.
  for(const fps of [30,60,144]){
   const high=capture(name,actions,'0',fps)
   assert.equal(high.text,fast.text,name+' at '+fps+' FPS')
   assert.deepEqual(high.report,fast.report)
  }
 }
})
