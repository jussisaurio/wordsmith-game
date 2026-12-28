import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {tmpdir} from 'node:os'
import {createCanvas} from '@napi-rs/canvas'
import {roomGallery} from './room-gallery.js'

test('room comparisons keep a fixed baseline, reuse identical pixels and locate the first change',t=>{
 const root=mkdtempSync(join(tmpdir(),'room-gallery-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 const c=createCanvas(1,1).getContext('2d')
 function run(options,rooms){
  const gallery=roomGallery(root,options)
  for(const [room,samples] of Object.entries(rooms)){
   for(const color of samples){
    c.fillStyle=color
    c.fillRect(0,0,1,1)
    gallery.sample(room,c.getImageData(0,0,1,1).data,c.canvas)
   }
  }
  return gallery.finish()
 }
 const original={a:['red','red'],b:['red','blue'],c:['blue','blue']}
 const {out}=run({save:'test',frames:'2',fps:'4'},original)
 const dir=dirname(out),json=join(dir,'rooms.json'),saved=readFileSync(json,'utf8')
 assert.equal(readdirSync(dir).filter(name=>name.endsWith('.png')).length,2)
 const compare={compare:'test'}
 const edited={...original,a:['red','blue'],d:original.c}
 delete edited.c
 const diff=run(compare,edited)
 assert.deepEqual(diff.changed,[{room:'a',first:1},{room:'d',first:0},{room:'c',first:0}])
 assert.match(readFileSync(diff.out,'utf8'),/"count":2,"rate":4/)
 assert.deepEqual(run(compare,edited),diff)
 assert.deepEqual(run(compare,original).changed,[])
 assert.equal(readFileSync(json,'utf8'),saved)
 assert.throws(()=>roomGallery(root,{...compare,fps:'30'}),/same frame/)
 assert.throws(()=>roomGallery(root,{save:'test'}),/EEXIST/)
 assert.throws(()=>roomGallery(root,{save:'../other'}),/alphanumeric/)
 assert.throws(()=>roomGallery(root,{save:'new',...compare}),/Choose/)
})
