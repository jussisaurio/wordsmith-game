import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {drawWord} from './town-art.js'
import {start,contents,pair,separate} from './town-engine.js'
import {pack} from './town-world.js'

function pixels(word,load){
 const c=createCanvas(32,32).getContext('2d')
 assert.ok(drawWord(c,word,0,load))
 return c.getImageData(0,0,32,32).data
}

// Olive and sage identify the rolled leaves, independently of the shape
// of the receiving vessel. The previous nested cup had neither color.
function leaves(data){
 let count=0
 for(let i=0;i<data.length;i+=4){
  const [r,g,b,a]=data.subarray(i,i+4)
  if(a&&g>r&&r>b+25)count++
 }
 return count
}

test('TEA is loose leaves and the joined TEACUP is empty porcelain',()=>{
 const s=start(undefined,{})
 s.world.apply([['TEA',pack],['CUP',pack]])
 assert.ok(leaves(pixels('TEA'))>25)
 for(const cup of ['CUP','TEACUP'])assert.equal(leaves(pixels(cup)),0)
 pair(s,'TEA','CUP','Join')
 assert.equal(contents(s,'TEACUP').amount,0)
 assert.deepEqual(pixels('TEACUP',contents(s,'TEACUP')),pixels('TEACUP'))
 assert.notDeepEqual(pixels('TEACUP'),pixels('CUP'))
})

test('putting tea into each town vessel adds visible leaves and unpacking restores its empty sprite',()=>{
 for(const word of ['CUP','TEACUP','PAN','BOWL','BEDPAN','WHEELBARROW','CAKE PAN','TEA BOWL','WATER BOWL']){
  const s=start(undefined,{})
  s.world.apply([['TEA',pack],[word,pack]])
  const empty=pixels(word)
  pair(s,'TEA',word,'Put in')
  const load=contents(s,word)
  assert.equal(load.material,'TEA',word)
  assert.ok(leaves(pixels(word,load))>leaves(empty),word)
  separate(s,word)
  assert.ok(s.world.held('TEA'),word)
  assert.deepEqual(pixels(word,contents(s,word)),empty,word)
 }
})

test('pouring a drink renders the liquid without its original cup or bottle',()=>{
 for(const word of ['HONEY TEA','FLOWER TEA','ROCK TEA','BUTTER TEA','HONEY WATER','FLOWER WATER','FIREWATER']){
  // No OffscreenCanvas exists here. Nested object art would require one.
  assert.notDeepEqual(pixels('CUP',{material:word,amount:1}),pixels('CUP'),word)
 }
})
