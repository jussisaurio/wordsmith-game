import {checkpoint} from './town-checkpoints.js'
import {encodePassword} from './password.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

test('cold reader sees the scene and resumes through player inputs', t=>{
 const dir=mkdtempSync(join(tmpdir(),'cold-read-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const run=(...actions)=>execFileSync(process.execPath,['playtest.js','reader',...actions],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 const title=run()
 assert.match(title,/Wordsmith\nControls: Play/)
 const start=run('Play')
 assert.match(start,/Pack: —/)
 const png=readFileSync(start.split('\n')[0])
 assert.equal(png.readUInt32BE(16),960)
 assert.ok(png.readUInt32BE(20)>640)
 assert.match(start,/Miller — Your sister Pip is getting married on the island today\./)
 assert.match(start,/Controls: Next \| Skip/)
 const second=run('next')
 assert.match(second,/You promised to bake her wedding cake yourself\./)
 assert.doesNotMatch(second,/\b(?:layers?|tiers?)\b/i)
 assert.match(second,/Controls: Next \| Skip/)
 assert.notEqual(start,second)
 assert.match(run('back'),/Use next or skip/)
 const playing=run('skip')
 assert.doesNotMatch(playing,/Controls:.*(?:next|skip|take|split|join|place|pour)/i)
 const picked=run('click 216 329')
 assert.match(picked,/Pack: WHEELBARROW/)
 const controls=output=>output.match(/Controls: .*/)[0]
 assert.equal(controls(run('wheelbarrow')),controls(picked))
 assert.match(run('right wheelbarrow'),/Pack: WHEEL \| BARROW/)
 assert.match(run('wheel','barrow'),/Pack: WHEELBARROW/)
 assert.match(run('right WHEELBARROW','wheel','click 350 155'),/Pack: BARROW/)
 assert.match(run('barrow','click 287 350'),/Pack: —/)
 assert.match(run('click 544 288'),/Miller — .+\nControls: Done/ )
 assert.match(run('done'),/The Old Mill/)
 const goal=run('goal')
 assert.match(goal,/Your sister Pip is getting married on the island today\. You promised to bake her wedding cake yourself\./)
 assert.doesNotMatch(goal,/\b(?:layers?|tiers?)\b/i)
 assert.doesNotMatch(run('back'),/Your sister Pip/)
 const report=JSON.parse(run('--report'))
 assert.deepEqual([report.pickupsBeforeUse,report.firstUse,report.firstWorldUse,report.peakPack],[1,6,11,2])
 assert.deepEqual(report.placements,[13])
 assert.deepEqual(report.events.map(e=>e.kind),['pickup','edit','edit','edit','use','place'])
})

test('the skipper offers a crossing and declining leaves the player on deck',t=>{
 const dir=mkdtempSync(join(tmpdir(),'ferry-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const run=(...actions)=>execFileSync(process.execPath,['playtest.js','ferry',...actions],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 const skipper='click 96 216'
 assert.match(run('--state=after','click 128 352',skipper),/Stay .* Sail to Herring Quay/)
 assert.match(run('stay'),/Bellflower Isle/)
 assert.match(run(skipper,'sail'),/Herring Quay/)
})

test('the offline pack distinguishes exposures and accepts a unique short name',t=>{
 const dir=mkdtempSync(join(tmpdir(),'exposures-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const run=(...actions)=>execFileSync(process.execPath,['playtest.js','slides',...actions],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 const both=run('--state=rocks','click 160 352','silver','skip','E','right 532 368','slide')
 assert.match(both,/Choose a full label from the pack/)
 assert.match(both,/Pack: SLIDE · Lighthouse \| OLIVE \| WINE \| SLIDE · Rocks/)
 const one=run('slide · rocks','click 532 368','slide')
 assert.match(one,/Pack: \*SLIDE · Lighthouse \| OLIVE \| WINE\n/)
 const report=JSON.parse(run('--report'))
 assert.equal(report.peakPack,4)
 assert.deepEqual(report.events.map(e=>e.pack),[
  ['SLIDE · Lighthouse','OLIVE','WINE','SLIDE · Rocks'],['SLIDE · Lighthouse','OLIVE','WINE']
 ])
})

test('both the ceremony and Skip land on the second Play screen',t=>{
 const dir=mkdtempSync(join(tmpdir(),'title-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 for(const path of [['skip'],['begin','wait 10','wait 10','wait 10','wait 10','wait 10']]){
  const run=(...actions)=>execFileSync(process.execPath,['playtest.js',path[0],...actions],
   {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
  assert.match(run('--state=wedding',...path),/Swordsmith\nControls: Play(?! \| Password)/)
  const reception=run('Play')
  assert.match(reception,/Bellflower Isle[\s\S]*swing/i)
  assert.doesNotMatch(reception,/village words|You found/i)
 }
})

test('a shared password resumes mid-exchange and a typo leaves the pack alone',t=>{
 const dir=mkdtempSync(join(tmpdir(),'password-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const run=(id,...actions)=>execFileSync(process.execPath,['playtest.js',id,...actions],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 const first=run('sender','--state=bar','click 160 186')
 assert.match(first,/Nell — Leave that press alone/)
 assert.match(run('sender','done','click 480 288','skip','E','N','W','click 224 416','right EGGPLANTS','EGG','click 224 416','E','S','W','PLANTS','click 672 180','E','E','PANTS','click 672 288','skip'),/PANTS → NOTE/)
 assert.match(run('sender','W','W','NOTE','click 160 186','skip'),/NOTE → TROUSER PRESS/)
 const code=run('sender','right TROUSER PRESS','password').match(/Your password (W3\.[\w-]+)/)[1]
 assert.match(run('recipient','password','load https://example.org/#password='+code),/Pack: TROUSER \| PRESS/)
 assert.match(run('recipient','E','E','TROUSER','click 672 288'),/Pack: .*TROUSER \| PRESS.*MY TROUSERS/s)
 assert.match(run('recipient','next'),/Pack: \*TROUSER \| PRESS.*iron them/s)
 assert.match(run('recipient','next'),/Pack: CLOAK \| PRESS.*take my cloak/s)
 assert.match(run('recipient','done','password','load W1.bad'),/didn’t work/)
 assert.match(run('recipient','back'),/Pack: CLOAK \| PRESS/)
})

test('skip on the first visible page still lets Ned explain his trade on the next tap',t=>{
 const dir=mkdtempSync(join(tmpdir(),'skip-ned-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const result=execFileSync(process.execPath,['playtest.js','ned','--state=hotel','click 672 288','skip','click 672 288'],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 assert.match(result,/Ned — .*trousers.*pants/)
})

test('one sustained direction crosses one threshold, even with keyboard repeat',t=>{
 const dir=mkdtempSync(join(tmpdir(),'town-keys-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const run=(...actions)=>execFileSync(process.execPath,['playtest.js','cab',...actions],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 assert.match(run('--state=diner','holdkey ArrowLeft'),/Engine Shed \|/)
 assert.match(run('holdkey ArrowLeft'),/Silver Junction \|/)
 assert.match(run('holdkey a'),/Station Allotment \|/)
})

test('the ship crossing and direct Venice start both reach a playable quay',t=>{
 const dir=mkdtempSync(join(tmpdir(),'venice-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 for(const state of ['ship','venice']){
  const run=(...actions)=>execFileSync(process.execPath,['playtest.js',state,...actions],
   {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
  assert.match(run('--state='+state,...(state==='ship'?['skip']:[]),'skip','skip'),/Venice · Grand Canal/)
  assert.equal(JSON.parse(run('--report')).atHandoff,true)
  assert.match(run('W'),/Municipal Baths/)
  assert.match(run('E'),/Venice · Grand Canal/)
 }
})

test('the same ship save crosses into Venice only with the preview query',t=>{
 const dir=mkdtempSync(join(tmpdir(),'ship-gate-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const run=(...actions)=>execFileSync(process.execPath,['playtest.js',...actions],
  {encoding:'utf8',env:{...process.env,TMPDIR:dir,TMP:dir,TEMP:dir}})
 const save='--state='+encodePassword(checkpoint('ship'))
 assert.match(run('public',save,'skip'),/Return to Silver Junction/)
 assert.match(run('public','next'),/Engine Shed/)
 assert.match(run('preview',save+'&venice=1','skip','skip','skip'),/Venice · Grand Canal/)
})
