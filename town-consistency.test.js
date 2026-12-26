import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {createCatalog} from './town-catalog.js'
import {effect} from './town-fx.js'
import {start,interact} from './town-engine.js'
import {pack,square} from './town-world.js'
import {replay} from './tools/town-fuzz.js'

test('the intact flowerbed draws bees away from the comb',()=>{
 const r=replay([['go','S'],['tap','FLOWERBED'],['go','W'],['go','N'],['use','FLOWERBED','hive'],['tap','hive']])
 assert.ifError(r.issue)
 assert.ok(r.g.state.world.held('HONEYCOMB'))
})

test('pollen follows blooms and cold objects produce no steam or sparks',()=>{
 function particles(w,catalog){
  const c=createCanvas(80,80).getContext('2d')
  c.translate(40,40)
  effect(c,w,.25,catalog)
  return c.getImageData(0,0,80,80).data.some(Boolean)
 }
 for(const word of ['CUP','TEACUP','TEA','MARIGOLD','FIREWATER'])assert.equal(particles(word),false,word)
 assert.ok(particles('FLOWERBED'))
 assert.ok(particles('MARIGOLD',createCatalog({MARIGOLD:{tags:['bloom']}})))
})

test('neither placing nor crafting can trap the player inside a fence',()=>{
 for(const joining of [false,true]){
  const s=start(),here=square(s.room,s.pos),held=joining?'BAR':'BARBED'
  assert.ok(s.world.apply(joining?[[held,pack],['BED',here]]:[[held,pack]]))
  assert.equal(interact(s,s.pos,joining?'Join':'place',held),false)
  assert.ok(s.world.held(held))
  if(joining)assert.equal(s.world.at(here).word,'BED')
 }
})
