import test from 'node:test'
import assert from 'node:assert/strict'
import {checkpoint} from './town-checkpoints.js'
import {TownSession} from './town-interactions.js'
import {sites,exits,floor,route} from './town-map.js'
import {hit,identify} from './town-view.js'
import {previewComplete} from './wedding-cast.js'

function visit(s){
 let reply
 const g=new TownSession(s,e=>{if(e.type==='result')reply=e.result})
 return (x,y)=>{
  reply=null
  g.target(hit(s,x,y))
  for(let i=0;i<80&&g.path;i++)g.tick(.13)
  assert.ok(!g.path)
  return reply
 }
}

test('ordinary portraits before the wedding and reversible studio travel',()=>{
 const s=checkpoint('studio'),click=visit(s)
 assert.equal(click(176,96).sequence,'portrait')
 assert.equal(click(304,96).subject,'gardener')
 assert.equal(s.room,'darkroom')
 click(240,304)
 assert.equal(s.room,'square')
 click(369,90)
 assert.equal(s.room,'darkroom')
})

for(const [x,subject] of [[176,'miller'],[304,'gardener']]){
 test('inspecting the '+subject+' print is optional and the composite starts the crossing',()=>{
  const s=checkpoint('square'),click=visit(s)
  assert.equal(identify(s,hit(s,368,120)),'Darkroom')
  const before=s.world.all()
  click(368,120)
  assert.equal(s.room,'darkroom')
  const portrait=click(x,96)
  assert.equal(portrait.sequence,'portrait')
  assert.equal(portrait.subject,subject)
  assert.equal(s.room,'darkroom')
  assert.equal(identify(s,sites.darkroom.lightTable),'Double exposure')
  const capture=click(240,103)
  assert.equal(capture.sequence,'exposure')
  assert.equal(capture.subject,undefined)
  assert.ok(floor('darkroom',capture.origin))
  assert.equal(s.room,'station')
  assert.ok(floor(s.room,s.pos))
  assert.deepEqual(new Set(exits(s.room).map(e=>e.to)),new Set(['allotment','works','boulevard']))
  assert.ok(before.every(item=>item.at!=='pack'))
  assert.deepEqual(s.bag,[])
  assert.deepEqual(s.world.all().map(i=>[i.id,i.word]),before.map(i=>[i.id,i.word]))
  assert.equal(identify(s,sites.station.groom),'Groom')
  for(const n of Object.values(sites.station))assert.ok(route(s.room,s.pos,n,1,s.world))
  assert.match(click(176,144).lines.join(' '),/Pip.*rose/)
  assert.deepEqual(s.bag,['ROSE'])
  assert.ok(!previewComplete(s))
  assert.match(click(304,144).lines[1],/groom/)
  assert.ok(!previewComplete(s))
 })
}

test('the composite cannot be dragged onto a tile in the next chapter',()=>{
 const s=checkpoint('darkroom'),session=new TownSession(s)
 session.carry(sites.darkroom.lightTable,sites.station.regulator)
 for(let i=0;i<80&&session.path;i++)session.tick(.13)
 assert.equal(s.room,'darkroom')
 assert.equal(session.source(sites.darkroom.lightTable),undefined)
})

test('the quay advert can be inspected before the wedding',()=>{
 const s=checkpoint('studio')
 s.room='quay'
 s.pos=sites.quay.advert+15
 const shot=visit(s)(80,32)
 assert.equal(shot.subject,'advert')
 assert.equal(s.room,'quay')
})

test('there is no lighthouse slide to take before the wedding',()=>{
 const s=checkpoint('studio')
 assert.equal(identify(s,sites.darkroom.lightTable),'')
 assert.equal(new TownSession(s).source(sites.darkroom.lightTable),undefined)
})
