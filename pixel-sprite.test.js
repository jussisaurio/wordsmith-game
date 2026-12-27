import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {pixelSprite} from './pixel-sprite.js'

test('fractional camera zoom keeps neighboring sprite pixels opaque and sharp',t=>{
 globalThis.OffscreenCanvas=function(w,h){return createCanvas(w,h)}
 t.after(()=>{delete globalThis.OffscreenCanvas})
 const c=createCanvas(40,40).getContext('2d')
 c.scale(1.25,1.25)
 const stripe=pixelSprite(q=>{
  for(let i=0;i<32;i++){
   q.fillStyle=i%2?'#ff0000':'#0000ff'
   q.fillRect(i,0,1,32)
  }
  return true
 })
 c.imageSmoothingEnabled=true
 assert.equal(stripe(c),true)
 assert.equal(c.imageSmoothingEnabled,true)
 const {data}=c.getImageData(0,0,40,40)
 for(let i=0;i<data.length;i+=4){
  assert.equal(data[i+3],255)
  assert.ok(data[i]===255||data[i+2]===255)
 }
})
