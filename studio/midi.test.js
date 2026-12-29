import {test} from 'node:test'
import assert from 'node:assert/strict'
import {midi} from './midi.js'
import {voices} from '../score.js'

function tracks(data){
 const bytes=Buffer.from(data)
 assert.equal(bytes.toString('ascii',0,4),'MThd')
 assert.equal(bytes.readUInt16BE(8),1)
 const count=bytes.readUInt16BE(10),rows=[]
 let offset=14
 for(let i=0;i<count;i++){
  assert.equal(bytes.toString('ascii',offset,offset+4),'MTrk')
  const size=bytes.readUInt32BE(offset+4)
  offset+=8
  const row=bytes.subarray(offset,offset+size)
  assert.deepEqual([...row.subarray(-3)],[255,47,0])
  rows.push(row)
  offset+=size
 }
 assert.equal(offset,bytes.length)
 return rows
}
const example={version:1,title:'Studio',bars:1,meter:4,bpm:120,division:7,
 tracks:[{voice:'harp',gain:.5,notes:[[1,60,2,100],[3,62,1,80]]}]}

test('editable performance carries tempo, seven-way subdivisions, rests and scaled velocity',()=>{
 const [meta,notes]=tracks(midi(example))
 assert.ok(meta.includes(Buffer.from([255,81,3,7,161,32])))
 assert.ok(meta.includes(Buffer.from([255,88,4,4,2,24,8])))
 // 120 ticks per seventh of a beat, including a 240-tick held note.
 assert.ok(notes.includes(Buffer.from([120,144,60,50,129,112,128,60,0,0,144,62,40,120,128,62,0])))
})

test('muted lanes are omitted and no melodic track uses the drum channel',()=>{
 const lanes=Array.from({length:12},(_,i)=>({...example.tracks[0],voice:voices.filter(name=>name!=='kit')[i],gain:i===4?0:1}))
 const [, ...parts]=tracks(midi({...example,tracks:lanes}))
 assert.equal(parts.length,11)
 for(const lane of parts)assert.ok(!lane.includes(0x99))
 assert.ok(parts.at(-1).includes(0x9c))
 assert.throws(()=>midi({...example,division:0}),/division/)
})

test('kit uses the percussion channel and pitch scoops return to centre before note off',()=>{
 const [,kit,solo]=tracks(midi({...example,tracks:[
  {voice:'kit',gain:1,notes:[[0,36,1,107],[7,38,2,91]]},
  {voice:'square',gain:1,notes:[[0,73,4,95,-600],[7,74,1,101]]}
 ]}))
 assert.ok(kit.includes(Buffer.from([153,36,107])))
 assert.ok(kit.includes(Buffer.from([153,38,91])))
 assert.ok(!kit.includes(201))
 assert.ok(solo.includes(Buffer.from([225,0,32,0,145,73,95])))
 assert.ok(solo.indexOf(Buffer.from([225,0,64]))<solo.indexOf(129))
 assert.ok(solo.includes(Buffer.from([225,0,64])))
})

test('tempo map reaches the last bar at the same tick after a slowdown',()=>{
 const [meta]=tracks(midi({...example,tempo:[[1,60]]}))
 assert.ok(meta.includes(Buffer.from([120,255,81,3,15,66,64,153,40,255,47,0])))
})
