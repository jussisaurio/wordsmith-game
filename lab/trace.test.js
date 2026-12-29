import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {timeline,validate,filtered,point,time} from './trace.js'
import {record} from './capture.js'

function row(ms,kind='change'){
 return {ms,kind,action:'Next',scene:'Station',speaker:'Mike',line:'A tune',status:'conversation',device:'400 × 900',pack:['* CLOCK'],points:[]}
}
const image=createCanvas(480,320).toDataURL()
test('recorded scenes round trip with distinct captions, deduplicated images and searchable marks',()=>{
 const tape=timeline('station')
 assert.ok(tape.append(row(30),image))
 assert.ok(tape.append(row(62,'mark'),image))
 const restored=validate(JSON.parse(JSON.stringify(tape.data)))
 assert.equal(restored.images.length,1)
 assert.deepEqual(filtered(restored.frames,'clock'),[0,1])
 assert.deepEqual(filtered(restored.frames,'MIKE',true),[1])
 assert.deepEqual(filtered(restored.frames,'missing'),[])
 assert.equal(time(72345),'1:12.3')
})
test('untrusted recordings cannot refer to remote images or out of bounds frames',()=>{
 const tape=timeline('title')
 tape.append(row(200),image)
 tape.append(row(300),image)
 for(const patch of [{image:-1},{image:1},{ms:180},{points:[[480,200]]},{pack:[{}]},{kind:'playScript'}]){
  const altered=structuredClone(tape.data)
  Object.assign(altered.frames[1],patch)
  assert.throws(()=>validate(altered))
 }
 for(const url of ['https://example.org','data:text/html;base64,YQ==',createCanvas(8,8).toDataURL()]){
  assert.throws(()=>validate({...tape.data,images:[url]}))
 }
 assert.throws(()=>validate({...tape.data,start:'__proto__'}))
 assert.ok(!tape.append(row(86400001),image))
})
test('pointer samples map back to native game pixels on scaled viewports',()=>{
 const bounds={left:10,top:50,width:720,height:480,right:730,bottom:530}
 assert.deepEqual(point(bounds,370,290),[240,160])
 assert.deepEqual(point(bounds,729,529),[479,319])
 assert.equal(point(bounds,730,530),undefined)
})
test('only gameplay input is captured and password panels suspend sampling',t=>{
 t.mock.timers.enable({apis:['setInterval']})
 const listeners={},doc={
  documentElement:{clientWidth:960,clientHeight:720},
  getElementById:id=>elements[id],elementFromPoint:()=>world,
  querySelector:q=>q==='dialog[open]'?modal:null,
  addEventListener:(name,fn,{signal})=>{
   listeners[name]=fn
   signal.addEventListener('abort',()=>delete listeners[name])
  }
 }
 const world={id:'world',getAttribute:()=> 'Mill',toDataURL:()=>image,
  getBoundingClientRect:()=>({left:0,top:0,width:480,height:320,bottom:320,right:480})}
 const elements={world,rack:{children:[]},speech:{textContent:'Daylight'},code:{value:'sensitive'}}
 let modal=null
 const stop=record(doc,'title',()=>{},()=>assert.fail('unexpected limit'))
 listeners.keydown({target:{},key:'a',ctrlKey:true})
 listeners.keydown({target:{closest:()=>true},key:'s'})
 listeners.keydown({target:{},key:'B'})
 listeners.keydown({target:{},key:'ArrowUp'})
 listeners.pointerdown({isPrimary:true,pointerId:1,clientX:12,clientY:20,timeStamp:50})
 listeners.pointerup({pointerId:1,clientX:100,clientY:20,timeStamp:115})
 modal={id:'passwordPanel'}
 elements.speech.textContent='sensitive'
 listeners.keydown({target:{},key:'a'})
 t.mock.timers.tick(1000)
 stop.stop()
 assert.equal(stop.data.frames.length,4)
 assert.deepEqual(stop.data.frames.at(-1).points,[[12,20],[100,20]])
 assert.ok(!JSON.stringify(stop.data).includes('sensitive'))
 assert.deepEqual(listeners,{})
})
