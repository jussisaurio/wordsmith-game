import test from 'node:test'
import assert from 'node:assert/strict'
import {Wedding,ceremony} from './wedding.js'
import {checkpoint} from './town-checkpoints.js'
import {talk} from './town-lines.js'

test('the preview waits for input, then plays through once without input',()=>{
 const film=new Wedding('CAKE',true)
 film.tick(60)
 assert.equal(film.beat.shot,'ready')
 film.next()
 for(const beat of ceremony){
  assert.equal(film.beat,beat)
  film.tick(beat.duration)
 }
 assert.equal(film.beat,undefined)
})
test('advancing during development reveals the print, skip still ends immediately',()=>{
 const film=new Wedding('CAKE')
 for(let i=0;i<ceremony.length&&film.beat?.shot!=='photo';i++)film.next()
 assert.equal(film.beat.shot,'photo')
 film.tick(.2)
 film.next()
 assert.equal(film.beat.shot,'photo')
 assert.equal(film.exposure,1)
 film.next()
 assert.equal(film.beat.shot,'changed')
 film.skip()
 assert.equal(film.beat,undefined)
})
test('the missing first mate stays silent even when offered a familiar word',()=>{
 const s=checkpoint('delivery')
 assert.match(talk(s,'mate','COMB').lines[0],/fur/)
 const after=checkpoint('after')
 for(const word of ['COMB','BED',null])assert.equal(talk(after,'mate',word).silent,true)
})
