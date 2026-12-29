import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {joke,inspectionAside} from './town-lines.js'
import {veniceAside} from './venice-asides.js'
import {stationWords} from './gramophone.js'

test('every Silver Junction word has a distinct aside',()=>{
 const lines=stationWords.map(word=>inspectionAside({word}))
 assert.ok(lines.every(Boolean))
 assert.equal(new Set(lines).size,stationWords.length)
})

test('exact thoughts take precedence over modifier templates and stacks keep the noun',()=>{
 const line=word=>veniceAside({word})
 assert.equal(line('HIGH FISH'),joke('HIGH FISH'))
 assert.match(line('TRAVELLING SILVER HEELS'),/these heels/)
 assert.match(line('SUPER QUICK PLASTIC TROPHY'),/this trophy/)
 assert.match(line('QUICK SILVER IDA'),/Ida/)
 assert.ok(line('DRAWING')&&line('RING'))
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
 const lagoon=replay('lagoon')
 const steam=joke('STEAMER')
 assert.ok(lagoon('--state=venice','skip','skip','hover 672 288','wait 2').includes(steam))
 assert.ok(lagoon('shortcut','wait 9').includes(steam))
 const board=lagoon('click 672 288','wait 2')
 assert.match(board,/Promenade Deck/)
 assert.ok(!board.includes(steam))
 const hull=replay('hull')('--state=venice','skip','skip','N','hover 352 288','wait 2')
 assert.match(hull,/Hover: Museum hull/)
 assert.ok(!hull.includes(joke('BELL')))
 const camera=inspectionAside({fixture:'shutter'})
 assert.match(camera,/museum/)
 assert.ok(pier('--state=lighthouse','hover 672 288','wait 7').includes(camera))
 assert.ok(!pier('hover 20 20','wait 0.1').includes(camera))
})
