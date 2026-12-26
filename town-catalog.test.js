import test from 'node:test'
import assert from 'node:assert/strict'
import {props,has,fits,desserts,createCatalog} from './town-catalog.js'

test('whole words retain only their own physical capabilities',()=>{
 assert.ok(has('FIRE','ignition'))
 assert.ok(has('FIREWOOD','fuel'))
 assert.ok(!has('FIREWOOD','ignition'))
 assert.ok(!has('FIREFLY','ignition'))
 assert.ok(has('HONEYFLOWER','fragrant')&&has('HONEYFLOWER','bloom'))
 assert.ok(!has('BUTTERFLY','bloom'))
 assert.ok(has('BOWL','bakeware')&&has('PAN','bakeware'))
 assert.ok(!has('BEDPAN','bakeware'))
 assert.ok(!has('WHEELBARROW','bakeware'))
})

test('containment, portability and food use are independent',()=>{
 assert.equal(props('CAKE').portable,false)
 assert.ok(has('CAKE','dessert'))
 assert.ok(!desserts.includes('CAKE'))
 assert.ok(desserts.includes('HONEY CAKE'))
 assert.ok(fits('cup','flour'))
 assert.ok(fits('BEDPAN','FLOUR'))
 assert.ok(fits('WHEELBARROW','CAKE'))
 assert.ok(!fits('BARROW','CAKE'))
 assert.ok(!fits('BOWL','CAKE'))
 assert.ok(!fits('CUP','ROCK'))
 assert.ok(!fits('CUP',undefined))
 assert.ok(!fits('FIRE','WATER'))
})

test('a new vehicle, ingredient or vessel needs no pair-specific rule',()=>{
 const local=createCatalog({
  WAGON:{capacity:4,tags:['cart']},
  TART:{size:1,tags:['fragrant','dessert']},
  'IRON POT':{capacity:2,tags:['bakeware']}
 })
 assert.ok(local.fits('wagon','cake'))
 assert.ok(local.has('iron pot','bakeware'))
 assert.ok(local.desserts.includes('TART'))
 assert.ok(local.fits('CUP','TART'))
 assert.ok(local.fits('IRON POT','TART'))
 assert.ok(!local.fits('IRON POT','CAKE'))
 assert.ok(!fits('WAGON','CAKE'))
 assert.ok(!has('TART','dessert'))
})
