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

test('moving an unscaled or flipped sprite snaps its origin without smearing a column',()=>{
 const c=createCanvas(32,16).getContext('2d')
 const mark=pixelSprite(q=>{q.fillStyle='#ff0000';q.fillRect(0,0,1,1)})
 for(const sign of [-1,1])for(const offset of [.1,.45,.6,.93]){
  c.resetTransform()
  c.clearRect(0,0,32,16)
  c.translate(10+offset,4+offset)
  c.scale(sign,1)
  mark(c)
  const {data}=c.getImageData(0,0,32,16)
  const x=Math.round(10+offset)+(sign<0?-1:0)
  assert.equal(data[4*(32*Math.round(4+offset)+x)+3],255)
  assert.ok(Math.abs(c.getTransform().e-10-offset)<.00001)
 }
})

test('a walking pose retains the same native pixels while crossing the grid',async()=>{
 const {paint,paintPlayer}=await import('./room-art.js')
 const c=createCanvas(80,48).getContext('2d')
 for(const t of [0,.11,.21,.31]){
  c.clearRect(0,0,80,48)
  paint(c,'hero',t,'right',true)
  const pose=c.getImageData(0,0,32,32).data
  for(let i=0;i<32;i++){
   c.clearRect(0,0,80,48)
   paintPlayer(c,19+i+.4,19.1,'hero',t,'right',true)
   assert.deepEqual(c.getImageData(3+i,3,32,32).data,pose)
  }
 }
})
