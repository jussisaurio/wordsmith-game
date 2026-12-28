import {thumbnail} from './pixel-icon.js'
import {rackFit,rasterFit} from './pixel-display.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {pixelGrid} from './pixel-grid.js'
import {printPixels} from './pixel-type.js'
import {pixelLight} from './pixel-light.js'

function pixels(draw){
 const c=pixelGrid(createCanvas(72,40))
 draw(c)
 return c.getImageData(0,0,72,40).data
}

test('camera and local offsets compose before rounding to the final pixel',()=>{
 const translated=pixels(c=>{
  c.translate(.35,0);c.scale(1.25,1)
  c.fillRect(1,0,3,1)
 })
 assert.deepEqual(translated,pixels(c=>{
  c.scale(1.25,1);c.fillRect(1.28,0,3,1)
 }))
 assert.equal(translated[7],0)
 assert.equal(translated[11],255)
})

test('adjacent strips share opaque edges at any scale, flip and quarter turn',()=>{
 for(const a of [.75,1,1.25,1.5,2,-1.25])for(const turn of [0,Math.PI/2]){
  const frame=pixels(c=>{
   c.translate(35.2,19.65);c.rotate(turn);c.scale(a,1)
   for(let i=-8;i<8;i++){
    c.fillStyle=i%2?'#ff0000':'#0000ff'
    c.fillRect(i,-3,1,6)
   }
  })
  let count=0
  for(let i=3;i<frame.length;i+=4)if(frame[i]){
   assert.equal(frame[i],255)
   count++
  }
  assert.equal(count,16*Math.abs(a)*6)
 }
})
test('restoring the camera restores pixel placement for lettering and lights',()=>{
 const draw=c=>{pixelLight(c,23,20,18,'#ffb85088');printPixels(c,'32.0 s',15,11)}
 assert.deepEqual(pixels(draw),pixels(c=>{
  c.save();c.scale(2,3);c.translate(.7,.3);c.fillRect(-10,-8,2,2);c.restore()
  draw(c)
 }))
})

test('inventory sprite pixels match the board across device densities and zoom',()=>{
 for(const density of [1,1.1,1.25,1.5,2,2.625,3])for(const multiple of [1,2,3,4]){
  const slot={width:480*multiple/density,left:10,top:11}
  const {scale}=rasterFit(slot,480,density)
  const {small,width}=rackFit(scale,density)
  assert.ok(Math.abs(width*density/(small?16:32)-multiple)<1e-8)
 }
})
test('small icons preserve source colours without blending across outlines',()=>{
 const source=pixelGrid(createCanvas(32,32)),thumb=createCanvas(16,16).getContext('2d')
 source.fillStyle='#ff0000';source.fillRect(0,0,2,2)
 source.fillStyle='#000022';source.fillRect(0,0,1,2)
 source.fillStyle='#ffff00';source.fillRect(2,0,2,2)
 thumbnail(source,thumb)
 assert.deepEqual([...thumb.getImageData(0,0,3,1).data],[0,0,34,255,255,255,0,255,0,0,0,0])
})

test('compact icons require two visible samples and break equal votes in reading order',()=>{
 const input=new Uint8ClampedArray(32*32*4)
 const red=[255,0,0,80],blue=[0,0,255,80],white=[255,255,255,255]
 input.set(red,0)
 input.set([0,0,0,79],4)
 input.set(red,8)
 input.set(blue,12)
 input.set(blue,16)
 input.set(white,20)
 input.set(white,4*(32+4))
 let result
 thumbnail({getImageData:()=>({data:input})},{
  createImageData:()=>({data:new Uint8ClampedArray(16*16*4)}),
  putImageData:({data})=>result=data
 })
 assert.deepEqual([...result.slice(0,12)],[0,0,0,0,...red,...white])
})
