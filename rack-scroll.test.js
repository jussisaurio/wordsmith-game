import test from 'node:test'
import assert from 'node:assert/strict'
import {pageOffset,dragPager} from './rack-scroll.js'

test('variable height rows are fully exposed in both directions',()=>{
 for(const heights of [[44,44,44],[44,85,51,60,44,47,44],[80,40,44,78,40]]){
  let y=5
  const rows=heights.map(h=>{
   const top=y
   y+=h+6
   return {top,bottom:top+h}
  })
  for(const height of [100,111,140,165,240]){
   const max=Math.max(0,y+1-height)
   let top=0
   for(const down of [true,false]){
    const seen=new Set()
    for(let i=0;i<rows.length+2;i++){
     rows.forEach((row,j)=>{if(row.top>=top&&row.bottom<=top+height)seen.add(j)})
     if(top===(down?max:0))break
     const next=Math.max(0,Math.min(max,pageOffset(rows,top,height,down)))
     assert.ok(down?next>top:next<top)
     top=next
    }
    assert.equal(seen.size,rows.length)
   }
  }
 }
})

test('drag paging stops on leaving the controls or cancelling the pointer',t=>{
 t.mock.timers.enable({apis:['setInterval']})
 let count=0
 const button={isConnected:true,click(){count++}}
 const pager=dragPager()
 const target={closest:()=>button}
 pager.over(target)
 t.mock.timers.tick(370)
 assert.equal(count,1)
 pager.over(null)
 t.mock.timers.tick(900)
 assert.equal(count,1)
 pager.over(target)
 pager.stop()
 t.mock.timers.tick(900)
 assert.equal(count,1)
})

test('paging up uses the tallest button on each line and progresses inside oversize lines',()=>{
 const rows=[[5,49],[55,139],[55,99],[145,189],[195,239],[245,289]].map(([top,bottom])=>({top,bottom}))
 const first=pageOffset(rows,185,111,false)
 const second=pageOffset(rows,first,111,false)
 assert.ok(second<=55&&second+111>=139)
 assert.ok(pageOffset([{top:5,bottom:125}],0,100,true)>=25)
 assert.ok(pageOffset([{top:5,bottom:125}],32,100,false)<=5)
})
