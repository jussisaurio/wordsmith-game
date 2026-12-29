import test from 'node:test'
import assert from 'node:assert/strict'
import {createEngine,join,split,splits,describe,traits,hasTrait,combinations,contains} from './engine.js'
import {senses} from './lexicon/wordnet.js'
import {extra} from './lexicon/extra.js'

test('order, spacing, case and unavailable inputs',()=>{
  assert.equal(join(' fire ','Fly'),'FIREFLY')
  assert.equal(join('fly','fire'),null)
  assert.equal(join('house','fly'),'HOUSEFLY')
  assert.equal(join('','FIREFLY'),null)
  assert.equal(join('FI','REFLY'),null)
  assert.equal(join(null,undefined),null)
  assert.equal(split('FIRE'),null)
  assert.equal(split('constructor'),null)
  assert.equal(contains('__proto__'),false)
  assert.deepEqual(split('signal   flag'),['SIGNAL','FLAG'])
  assert.deepEqual(traits('nonexistentword'),[])
  assert.equal(describe('nonexistentword'),'')
})

test('inventory search respects duplicate tiles, preserves the input and tries both orders',()=>{
  const words=Object.freeze(['FLY','HOUSE','FIRE'])
  assert.deepEqual(combinations(words),[
    {left:'HOUSE',right:'FLY',word:'HOUSEFLY'},
    {left:'FIRE',right:'FLY',word:'FIREFLY'},
    {left:'FIRE',right:'HOUSE',word:'FIREHOUSE'},
  ])
  assert.deepEqual(combinations(['can']),[])
  assert.deepEqual(combinations(['can','CAN']),[{left:'CAN',right:'CAN',word:'CANCAN'}])
})

test('the geometry of a new dictionary defines the rules without adding recipes',()=>{
  const e=createEngine({SUN:[],TEA:[],POT:[],TEAPOT:[], 'SUN TEAPOT':['warm','A pot of sun tea.']})
  assert.equal(e.join('tea','pot'),'TEAPOT')
  assert.equal(e.join('sun','teapot'),'SUN TEAPOT')
  assert.equal(e.hasTrait('sun teapot','warm'),true)
  assert.deepEqual(e.split('sun teapot'),['SUN','TEAPOT'])
  assert.equal(e.join('sun','tea'),null)
  assert.equal(e.join('FIRE','FLY'),null)
})

test('a compound can be an ingredient, including words with multiple segmentations',()=>{
  assert.deepEqual(splits('BUTTERFLYFISH'),[['BUTTER','FLYFISH'],['BUTTERFLY','FISH']])
  for(const source of ['BEEKEEPER','GOALKEEPER']){
    const [,light]=split('MOONLIGHT')
    const [,house]=split('TREEHOUSE')
    const [,keeper]=split(source)
    const result=join(join(light,house),keeper)
    assert.equal(result,'LIGHTHOUSE KEEPER')
    assert.deepEqual(split(result),['LIGHTHOUSE','KEEPER'])
  }
})

test('semantic traits apply to results, not substrings',()=>{
  for(const [trait,words] of Object.entries({
    'portable-light':['FIREFLY','GLOWWORM','FLASHLIGHT','TORCH','FLASHLIGHT FISH'],
    'heat':['FIRE','BLOWTORCH','MATCH','FIREBALL','CAMPFIRE'],
    'maritime-signal':['LIGHTHOUSE','FOGHORN','BEACON','LIGHTSHIP','SIGNAL FIRE','SIGNAL LIGHT','LIGHTHOUSE KEEPER']
  }))for(const w of words){
    assert.ok(hasTrait(w,trait),w+' supports '+trait)
    assert.ok(describe(w))
  }
  for(const w of ['FIREFLY','FIREWOOD','FIREHOUSE','LIGHT','FIRELIGHT'])assert.ok(!hasTrait(w,'heat'),w)
  assert.ok(!hasTrait('MOONLIGHT','portable-light'))
  assert.ok(!hasTrait('HOUSEFLY','portable-light'))
})

test('the complete vocabulary round-trips every supported spelling and boundary',()=>{
  let count=0
  const dictionary={...senses,...extra},full=createEngine(dictionary)
  for(const word of Object.keys(dictionary)){
    assert.equal(contains(word),full.contains(word),word)
    assert.deepEqual(splits(word),full.splits(word),word)
    for(const [a,b] of splits(word)){
      assert.equal(join(a,b),word)
      count++
    }
  }
  assert.ok(count>38000)
})
