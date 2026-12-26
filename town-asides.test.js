import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {joke} from './town-lines.js'

test('inspection waits for a pause and clears when the pointer leaves or a word is taken',t=>{
 const dir=mkdtempSync(join(tmpdir(),'town-inspect-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const run=(...actions)=>execFileSync(process.execPath,['playtest.js','aside',...actions],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 const line=joke('WHEELBARROW')
 assert.ok(line)
 assert.ok(!run('skip','hover 216 329','wait 0.3').includes(line))
 assert.ok(run('wait 0.8').includes(line))
 assert.ok(!run('hover 20 20','wait 0.1').includes(line))
 const result=run('hover 216 329','wait 1','click 216 329','wait 4')
 assert.match(result,/Pack: WHEELBARROW/)
 assert.ok(!result.includes(line))
})
