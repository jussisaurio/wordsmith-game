import test from 'node:test'
import assert from 'node:assert/strict'
import {inspectLayout} from './measure.js'

const board={top:100,left:40,width:240,height:160}
const ok={width:320,height:568,dpr:2,pageWidth:320,pageHeight:568,board,expected:14,words:14,misses:[],spill:0}
test('a long pack stays within the viewport without moving the board',()=>{
 assert.deepEqual(inspectLayout(ok,board),[])
 assert.deepEqual(inspectLayout({...ok,board:{...board,top:88}},board),['Board moved between saves'])
})
test('measure clipping, hidden words and pointer obstacles separately',()=>{
 assert.deepEqual(inspectLayout({...ok,pageWidth:358,spill:9,words:13,misses:['14/9']}),[
  'Page too wide by 38px','Expected 14 words','Blocked tiles 14/9','Inventory too wide by 9px'])
})
test('only allow shrinking when native pixels cannot fit',()=>{
 assert.deepEqual(inspectLayout({...ok,dpr:1}),[])
 assert.deepEqual(inspectLayout({...ok,dpr:3}),['Fractional pixel pitch'])
})
test('a steady board can still hide jumps within the inventory',()=>{
 assert.deepEqual(inspectLayout({...ok,growth:{first:7,moved:2}},board),['Items shift on pickup 7 (2 shifts)'])
})

test('inspection captions cannot shift the pack or lose their bottom line',()=>{
 const captions={moved:2,clipped:3,first:'FLOWER'}
 assert.deepEqual(inspectLayout({...ok,captions},board),[
  'Captions shift pack 2 times (FLOWER)','Overflowing captions 3 (FLOWER)'])
})

test('vertical overflow and clipped words are independent failures',()=>{
 assert.deepEqual(inspectLayout({...ok,pageHeight:569}),['Page too tall by 1px'])
 assert.deepEqual(inspectLayout({...ok,unreachable:2}),['Unreachable words 2'])
})
