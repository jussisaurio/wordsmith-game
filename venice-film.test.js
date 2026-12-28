import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {veniceFilm,durations} from './venice-film.js'

globalThis.OffscreenCanvas=createCanvas

function frame(id,t,state){
 const c=createCanvas(480,320).getContext('2d')
 veniceFilm(c,id,t,state)
 return Buffer.from(c.getImageData(0,0,480,320).data)
}

function fourLoads(id,t,person,pie){
 const frames=[{}, {[person]:true}, {[pie]:true}, {[person]:true,[pie]:true}].map(s=>frame(id,t,s))
 for(const [i,f] of frames.entries())
  for(const g of frames.slice(0,i))assert.ok(!f.equals(g),id+' lost a passenger or cargo at '+t)
}

test('the scout shows independent deliveries and returns to Venice alone',()=>{
 for(const t of [1.1,3.8,7.9])fourLoads('scout',t,'linaAboard','pieLoaded')
 assert.ok(frame('home',3.8,{}).equals(frame('home',3.8,{linaAboard:true,pieLoaded:true})))
})

test('prior deliveries change the manifest, loading and landing but not the voyage home',()=>{
 for(const id of ['board','load','sail'])fourLoads(id,durations[id],'linaHome','pieLoaded')
 assert.ok(frame('ending',1,{}).equals(frame('ending',1,{linaHome:true,pieSent:true})))
})

test('a posted pie finds the twins together only after Lina arrives',()=>{
 const same=t=>frame('parcel',t,{}).equals(frame('parcel',t,{linaHome:true}))
 assert.ok(same(1))
 assert.ok(!same(3))
 assert.ok(same(5.5))
})
