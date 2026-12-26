import test from 'node:test'
import assert from 'node:assert/strict'
import {createMill,fitsAxle,engages,crank,advanceMill} from './mill-power.js'

test('empty spindle and unrelated round objects cannot power the mill',()=>{
  const m=createMill()
  for(const w of [null,undefined,'FIRE-WHEEL','MILL','WATER','toString']){
    assert.equal(fitsAxle(w),false)
    assert.equal(crank(m,w),false)
    assert.equal(advanceMill(m,w,100),false)
    assert.deepEqual(m,createMill())
  }
  for(const w of ['WHEEL','WATERWHEEL','FLYWHEEL'])assert.ok(fitsAxle(w))
})

test('a light wheel tugs the belt but hand speed is bounded even with rapid input',()=>{
  const m=createMill()
  advanceMill(m,'WHEEL',10)
  assert.equal(engages('WHEEL'),false)
  assert.equal(m.attempted,false)
  for(let i=0;i<30;i++){
    crank(m,'WHEEL')
    advanceMill(m,'WHEEL',.1)
    assert.ok(m.speed>0&&m.angle>0)
    assert.ok(m.tension>0&&m.tension<1)
    assert.equal(m.latched,false)
  }
  assert.equal(advanceMill(m,'WHEEL',600),false)
  assert.equal(m.attempted,true)
  assert.equal(m.tension,0)
  assert.equal(m.shaft,0)
  assert.equal(m.progress,0)
  advanceMill(m,null,0)
  assert.equal(m.attempted,false)
  advanceMill(m,'WHEEL',0)
  assert.equal(m.attempted,false)
})

test('the stream tightens the belt and finishes a batch without a crank',()=>{
  const m=createMill()
  assert.ok(engages('WATERWHEEL'))
  assert.equal(crank(m,'WATERWHEEL'),false)
  assert.equal(advanceMill(m,'WATERWHEEL',1),false)
  assert.ok(m.angle>0&&m.tension>0&&m.tension<1)
  assert.equal(m.progress,0)
  assert.equal(advanceMill(m,'WATERWHEEL',1),false)
  assert.ok(m.latched&&m.shaft>0&&m.progress>0)
  assert.equal(advanceMill(m,'WATERWHEEL',4),true)
  assert.equal(m.progress,1)
  assert.equal(m.attempted,false)
  const coarse=createMill()
  assert.equal(advanceMill(coarse,'WATERWHEEL',6),true)
  assert.ok(Math.abs(coarse.shaft-m.shaft)<1e-9)
  assert.equal(advanceMill(m,'WATERWHEEL',600),false)
})

test('one push of an engaged wheel produces exactly one batch',()=>{
  const m=createMill()
  assert.ok(engages('FLYWHEEL'))
  advanceMill(m,'FLYWHEEL',20)
  assert.equal(m.progress,0)
  assert.ok(crank(m,'FLYWHEEL'))
  let batches=0
  for(let i=0;i<900;i++){
    if(advanceMill(m,'FLYWHEEL',1/60))batches++
    assert.ok(m.angle>=0&&m.angle<2*Math.PI)
    assert.ok(m.progress>=0&&m.progress<=1)
  }
  assert.equal(batches,1)
  assert.equal(advanceMill(m,null,1),false)
  assert.equal(advanceMill(m,'WATERWHEEL',30),false)
  assert.equal(m.progress,1)
})

test('no inherited momentum across removal or swap, no loss of partial work',()=>{
  const m=createMill()
  crank(m,'FLYWHEEL')
  advanceMill(m,'FLYWHEEL',1)
  assert.ok(m.speed>0&&m.progress>0)
  const saved=m.progress
  advanceMill(m,'WATERWHEEL',0)
  assert.equal(m.attempted,false)
  assert.equal(m.speed,0)
  advanceMill(m,'WATERWHEEL',1)
  assert.equal(m.progress,saved)
  advanceMill(m,'FLYWHEEL',50)
  assert.equal(m.progress,saved)
  assert.equal(m.speed,0)
  crank(m,'FLYWHEEL')
  advanceMill(m,null,0)
  assert.equal(m.speed,0)
})

test('frame length does not affect angular travel or grinding',()=>{
  for(const w of ['WHEEL','WATERWHEEL','FLYWHEEL']){
    const a=createMill(),b=createMill()
    crank(a,w);crank(b,w)
    advanceMill(a,w,2)
    for(let i=0;i<120;i++)advanceMill(b,w,1/60)
    for(const k of ['angle','shaft','speed','progress','tension'])assert.ok(Math.abs(a[k]-b[k])<1e-9)
  }
})
