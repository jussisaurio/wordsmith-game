import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {join,split,parse,isObject} from './venice-words.js'
import {veniceWord} from './venice-items.js'

test('repair sources, parts and kitchen experiments keep reversible seams',()=>{
 for(const [whole,left,right] of [
  ['STEEL WOOL','STEEL','WOOL'],['MEATBALLS','MEAT','BALLS'],
  ['STEEL BALLS','STEEL','BALLS'],['MEAT PIE','MEAT','PIE'],['FISH BALLS','FISH','BALLS']
 ]){
  assert.deepEqual(split(whole),[left,right])
  assert.equal(join(left,right),whole)
 }
 assert.deepEqual(parse('GIANT STEEL BALLS'),{base:'BALLS',traits:['GIANT','STEEL']})
 assert.ok(isObject('STEEL'))
 assert.equal(join('MINIATURE','STEEL'),'MINIATURE STEEL')
 for(const finish of ['PLASTIC','GOLD','SILVER','STEEL']){
  assert.equal(join('STEEL','LOW '+finish+' HEELS'),undefined)
  assert.equal(join(finish,'HIGH STEEL HEELS'),undefined)
 }
})

test('the same spheres keep distinct finishes when retrieved from the sprite cache',()=>{
 globalThis.OffscreenCanvas=createCanvas
 const c=createCanvas(32,32).getContext('2d')
 function picture(word){
  c.clearRect(0,0,32,32)
  veniceWord(c,word)
  return c.canvas.toBuffer('image/png').toString('base64')
 }
 const words=['BALLS','MEATBALLS','FISH BALLS','STEEL BALLS','SILVER BALLS','PLASTIC BALLS','GOLD BALLS']
 const icons=words.map(picture)
 assert.equal(new Set(icons).size,words.length)
 assert.deepEqual(words.map(picture),icons)
})
