import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {roomSamples,paintRoom} from './room-samples.js'
import {playtestDOM} from '../playtest-dom.js'
import {pixelGrid} from '../pixel-grid.js'
import {threshold} from '../threshold-art.js'
import {exits,sites} from '../town-map.js'
import {center,hit} from '../town-view.js'
import {Venice} from '../venice-engine.js'
import {edges,rooms,hitPort} from '../venice-map.js'

test('walk-through treads remain visible and tappable across room styles and palettes',()=>{
 const {document,OffscreenCanvas}=playtestDOM()
 Object.assign(globalThis,{document,OffscreenCanvas})
 const c=pixelGrid(createCanvas(480,320)),mask=pixelGrid(createCanvas(480,320))
 for(const [name,s] of roomSamples()){
  const port=s instanceof Venice
  const doors=port?Object.entries(edges).filter(([d])=>rooms[s.room][d]).map(([d,n])=>({d,n})):
   exits(s.room).filter(e=>!e.fixture||e.interior)
  if(port&&s.room==='quay')doors.push({n:rooms.quay.sites.steamer})
  paintRoom(c,s,0)
  for(const {n,d,interior} of doors){
   const [x,y]=center(n),left=x-16,top=y-16
   mask.clearRect(left,top,32,32)
   threshold(mask,n,interior?undefined:d)
   const ink=mask.getImageData(left,top,32,32).data
   const frame=c.getImageData(left,top,32,32).data
   let light=0,dark=0
   for(let i=0;i<ink.length;i+=4){
    if(!ink[i+3])continue
    const px=left+i/4%32,py=top+Math.floor(i/128)
    const target=port?hitPort(s.room,px,py,m=>s.tile(m),s.v):hit(s,px,py)
    assert.equal(target,n,name+' '+d+' at '+px+','+py)
    if(ink[i]>240&&frame[i]>210)light++
    if(ink[i]<50&&frame[i]<90)dark++
   }
   assert.ok(light>=90&&dark>=100,name+' '+d+' bright '+light+' dark '+dark)
  }
  if(name==='works'){
   assert.equal(hit(s,75,50),sites.works.cab,'buffet sign')
   for(let y=34;y<160;y++)assert.equal(hit(s,48,y),sites.works.cab,'step at '+y)
  }
 }
})
