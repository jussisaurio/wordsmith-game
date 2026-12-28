import test from 'node:test'
import assert from 'node:assert/strict'
import {rasterFit} from './pixel-display.js'

test('canvas texels land on whole physical pixels, including fractional zoom and rounded layout origins',()=>{
 for(const density of [1,1.1,1.25,1.5,1.75,2,2.625,3]){
  for(let n=1;n<=6;n++){
   const slot={width:Math.floor(480*n/density*64)/64,left:188.578125,top:37.5}
   const {x,y,scale}=rasterFit(slot,480,density)
   assert.ok(Math.abs(scale*density-n)<1e-8)
   for(const [origin,delta] of [[slot.left,x],[slot.top,y]]){
    assert.ok(Math.abs((Math.round(origin)+delta)*density-Math.round(origin*density))<1e-8)
   }
  }
 }
})
test('under one native raster, the complete board remains in view',()=>{
 assert.equal(rasterFit({width:350,left:0,top:0},480,1).scale,350/480)
})
