import test from 'node:test'
import assert from 'node:assert/strict'
import {overscan} from './overscan.js'
import {discontinuity} from './discontinuity.js'
import {cityLife} from '../venice-life.js'
import {tide} from '../venice-reef.js'
import {playtestDOM} from '../playtest-dom.js'
import {pixelGrid} from '../pixel-grid.js'
import {createCanvas} from '@napi-rs/canvas'

test('overscan counts corners once, honors erasure and clears the previous frame',()=>{
 const scan=overscan(32,32)
 const result=scan(c=>{c.fillRect(-1,-1,3,3);c.clearRect(-1,-1,1,1)})
 assert.deepEqual(result,{lost:4,visible:4,sides:['top','left']})
 assert.equal(scan(c=>c.fillRect(0,0,32,32)).lost,0)
})
test('motion checks flag a popped sprite across a tile boundary and allow a one-pixel step',()=>{
 const image=x=>Uint32Array.from({length:64*32},(_,i)=>i%64>=x&&i%64<x+16?0xffffffff:0)
 assert.equal(discontinuity(image(24),image(25),64,32).peak,0)
 assert.equal(discontinuity(image(24),image(64),64,32).peak,512)
})
test('ambient boats keep their hulls, passengers and oars in frame without a mask',()=>{
 const {document,OffscreenCanvas}=playtestDOM()
 Object.assign(globalThis,{document,OffscreenCanvas})
 const probe=overscan(480,320,8)
 for(const room of ['quay','bridge','baths']){
  let min=Infinity,max=0
  for(let i=0;i<42;i++){
   const {lost,visible}=probe(c=>cityLife(c,room,i*.51))
   assert.equal(lost,0,room+' frame '+i)
   min=Math.min(min,visible);max=Math.max(max,visible)
  }
  assert.ok(min>max*.85,room+' changed from '+min+' to '+max+' pixels')
 }
})
test('reef traffic enters gradually when the animation wraps',()=>{
 const c=pixelGrid(createCanvas(480,32))
 function shot(t){
  tide(c,t,'quay')
  return new Uint32Array(c.getImageData(0,0,480,27).data.buffer)
 }
 // Sweep the entire loop instead of relying on the current wrap timestamp.
 let last=shot(0),peak=0
 for(let i=1;i<=640;i++){
  const current=shot(i/20)
  peak=Math.max(peak,discontinuity(last,current,480,27).peak)
  last=current
 }
 assert.ok(peak<80,'Abrupt change of '+peak+' pixels')
})
