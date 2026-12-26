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

for(const [x,subject] of [[176,'mate'],[304,'groom']]){
 test('inspecting the '+subject+' print captures the player and restores both speakers',()=>{
  const s=checkpoint('square'),click=visit(s)
  assert.equal(identify(s,hit(s,368,120)),'Darkroom')
  const before=s.world.all()
  click(368,120)
  assert.equal(s.room,'darkroom')
  const capture=click(x,96)
  assert.equal(capture.sequence,'exposure')
  assert.equal(capture.subject,subject)
  assert.ok(floor('darkroom',capture.origin))
  assert.equal(s.room,'station')
  assert.ok(floor(s.room,s.pos))
  assert.equal(exits(s.room).length,0)
  assert.deepEqual(before,s.world.all())
  assert.equal(identify(s,sites.station.groom),'Groom')
  for(const n of Object.values(sites.station))assert.ok(route(s.room,s.pos,n,1,s.world))
  assert.equal(click(176,144).lines.length,2)
  assert.ok(!previewComplete(s))
  assert.match(click(304,144).lines[1],/your place/)
  assert.ok(!previewComplete(s))
 })
}
