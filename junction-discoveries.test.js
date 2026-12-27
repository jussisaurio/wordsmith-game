import test from 'node:test'
import assert from 'node:assert/strict'
import {checkpoint} from './town-checkpoints.js'
import {railProbes} from './tools/rail-probes.js'
import {pantsStyles} from './junction-pants.js'
import {TownSession} from './town-interactions.js'
import {bindInventory,drive} from './tools/town-replay.js'
import {checkTown} from './tools/town-fuzz.js'
import {encodePassword,decodePassword} from './password.js'

test('every novelty fitting can be saved, refused, split and traded as plain pants',()=>{
 const seen=new Set()
 railProbes((name,code,steps)=>{
  const word=steps.find(([op,w,target])=>op==='use'&&target==='ned'&&pantsStyles[w])?.[1]
  if(!word)return
  let s=decodePassword(code),g=new TownSession(s)
  for(const step of steps){
   assert.ok(drive(g,bindInventory(s,step)),step.join(' '))
   if(step[0]==='use'&&step[1]===word){
    s=decodePassword(encodePassword(s))
    checkTown(s)
    assert.ok(s.world.held(word))
    g=new TownSession(s)
   }
  }
  assert.ok(s.world.held('NOTE')&&s.world.held(pantsStyles[word]),word)
  checkTown(s)
  seen.add(word)
 })
 assert.deepEqual(seen,new Set(Object.keys(pantsStyles)))
})

test('pressing compounds, saving and pressing again preserves the original ingredients',()=>{
 const s=checkpoint('cloak'),g=new TownSession(s)
 const play=(...steps)=>steps.forEach(step=>{
  assert.ok(drive(g,bindInventory(s,step)),step.join(' '))
  checkTown(s)
 })
 const go=dirs=>play(...[...dirs].map(dir=>['go',dir]))
 const press=word=>play(['use',word,96])
 play(['use','PRESS',96])
 go('ENW')
 play(['tap','aubergines'],['tap','onions'])
 go('ESW')
 press('SPRING ONION')
 press('SPRING')
 assert.ok(s.world.held('SPRING'))
 for(const [ingredient,product] of [['EGG','EGG YOLK'],['ONION','ONION JUICE']]){
  press(ingredient)
  assert.ok(s.world.held(product))
  checkTown(decodePassword(encodePassword(s)))
  press(product)
  assert.ok(s.world.held(ingredient))
  press(ingredient)
  assert.equal(s.extractions[ingredient],1)
 }
 go('EE')
 play(['tap','drinks'])
 go('WW')
 press('WINEGLASS')
 play(['pair','JUICE','GLASS'])
 const restored=decodePassword(encodePassword(s))
 checkTown(restored)
 assert.ok(restored.world.held('JUICE GLASS'))
 press('ONION')
 assert.equal(s.extractions.ONION,1)
 press('JUICE GLASS')
 play(['use','JUICE','gramophone'])
 press('GOOSE')
 play(['pair','GOOSE','EGG'])
 const egg=decodePassword(encodePassword(s))
 checkTown(egg)
 assert.ok(egg.world.held('GOOSE EGG'))
 press('ONION')
 assert.equal(s.extractions.ONION,1,'juice in disguise is still in circulation')
 play(['split','GOOSE EGG'],['use','GOOSE','gramophone'])
 assert.ok(s.world.held('JUICE')&&s.world.held('EGG'))
 play(['use','WINE','gramophone'])
 press('SWINE')
 assert.ok(s.world.held('SWINE'))
 play(['use','SWINE','gramophone'],['pair','WINE','GLASS'])
 assert.ok(s.world.held('WINEGLASS'))
})
