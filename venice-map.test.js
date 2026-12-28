import test from 'node:test'
import assert from 'node:assert/strict'
import {Venice} from './venice-engine.js'
import {hitPort,rooms} from './venice-map.js'

test('returning a pickup anywhere along its counter uses the original storage site',()=>{
 for(const [room,id,left,right] of [['deck','case',1,4],['deck','horn',9,11],['market','tank',10,12],['glassworks','bottle',9,11]]){
  const game=new Venice()
  game.travel(room,97)
  const slot=rooms[room].sites[id],word=game.tile(slot).word
  const hit=x=>hitPort(room,x,148,n=>game.tile(n),game.v)
  for(const x of [left*32+1,(right+1)*32-1]){
   assert.equal(hit(x),slot)
   assert.ok(game.visit(hit(x),null).ok)
   assert.equal(hit(x),slot)
   assert.ok(game.route(hit(x)))
   assert.ok(game.visit(hit(x),game.world.held(word)).ok)
   assert.equal(game.tile(slot).word,word)
  }
  assert.notEqual(hit(left*32-1),slot)
  assert.notEqual(hit((right+1)*32),slot)
 }
})

test('the bollard stays a target and flask overhang respects paving and loose items',()=>{
 const {dock,steamer}=rooms.quay.sites
 const hit=(x,y,bottle='',loose)=>hitPort('quay',x,y,loose,{docked:!!bottle,bottle})
 for(const bottle of ['GIANT BOTTLE','BOTTLE','MINIATURE BOTTLE','']){
  assert.equal(hit(400,135,bottle),dock)
  assert.equal(hit(331,140,bottle),steamer)
  assert.notEqual(hit(368,155,bottle),dock)
 }
 assert.equal(hit(458,133,'HIGH GIANT BOTTLE'),dock)
 assert.equal(hit(368,144,'GIANT BOTTLE'),dock)
 assert.equal(hit(368,144,'GIANT BOTTLE',n=>n===71&&{word:'BOARD'}),71)
 assert.equal(hit(368,144,'BOTTLE'),71)
 assert.equal(hit(432,144),73)
})

test('the same bollard accepts a bottle again immediately after pickup',()=>{
 const game=new Venice()
 game.travel('glassworks',97)
 assert.ok(game.visit(rooms.glassworks.sites.bottle,null).ok)
 game.travel('quay',97)
 const hit=()=>hitPort('quay',400,148,n=>game.tile(n),game.v)
 for(let i=0;i<2;i++){
  assert.ok(game.visit(hit(),game.world.held('BOTTLE')).ok)
  assert.equal(game.v.docked,true)
  assert.ok(game.visit(hit(),null).ok)
  assert.equal(game.v.docked,false)
 }
})
