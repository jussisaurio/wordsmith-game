import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {joke,inspectionAside} from './town-lines.js'
import {stationWords} from './gramophone.js'

test('every Silver Junction word has a distinct aside',()=>{
 const lines=stationWords.map(word=>inspectionAside({word}))
 assert.ok(lines.every(Boolean))
 assert.equal(new Set(lines).size,stationWords.length)
})

test('inspection waits for a pause and clears when the pointer leaves or a word is taken',t=>{
 const dir=mkdtempSync(join(tmpdir(),'town-inspect-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const replay=id=>(...actions)=>execFileSync(process.execPath,['playtest.js',id,...actions],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 const run=replay('aside'),pier=replay('pier')
 const line=joke('WHEELBARROW')
 assert.ok(line)
 assert.ok(!run('Play','skip','hover 216 329','wait 0.3').includes(line))
 assert.ok(run('wait 0.8').includes(line))
 assert.ok(run('shortcut','wait 9').includes(line))
 assert.ok(!run('hover 20 20','wait 0.1').includes(line))
 const result=run('hover 216 329','wait 1','click 216 329','wait 4')
 assert.match(result,/Pack: WHEELBARROW/)
 assert.ok(!result.includes(line))
 const selected=run('WHEELBARROW','wait 3','shortcut','wait 9')
 assert.match(selected,/Pack: \*WHEELBARROW/)
 assert.ok(selected.includes(line))
 const camera=inspectionAside({fixture:'shutter'})
 assert.match(camera,/museum/)
 assert.ok(pier('--state=lighthouse','hover 672 288','wait 7').includes(camera))
 assert.ok(!pier('hover 20 20','wait 0.1').includes(camera))
})
