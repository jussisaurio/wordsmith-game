import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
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
