import test from 'node:test'
import assert from 'node:assert/strict'
import {anchor,sites} from './town-geometry.js'
import {playtestDOM} from './playtest-dom.js'

// Include the document listeners to exercise overlapping browser inputs.
async function controls(t,room){
 const {world,$,document,OffscreenCanvas}=playtestDOM(),events={}
 document.body=document.createElement('body')
 document.addEventListener=(name,fn)=>(events[name]??=[]).push(fn)
 let frame,ms=0
 const globals={document,OffscreenCanvas,window:{addEventListener(){}},location:{search:'?state='+room},
  requestAnimationFrame:fn=>frame=fn,onkeydown:null,onkeyup:null,onblur:null}
 for(const [key,value] of Object.entries(globals)){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{configurable:true,writable:true,value})
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key])
 }
 await import('./town.js?test='+room)
 const tick=()=>frame(ms+=50,false)
 tick()
 return {$,world,tick,down:(key,repeat=false)=>onkeydown({key,repeat,preventDefault(){}}),
  up:key=>onkeyup({key}),press:target=>events.pointerdown.forEach(fn=>fn({target,isPrimary:true,button:0,pointerId:1}))}
}

test('opening Words during a rack hold keeps the inventory intact',async t=>{
 const {world,$,down,press,tick}=await controls(t,'hotel')
 const [clientX,clientY]=anchor('veniceEast',sites.veniceEast.drinks)
 world.oncontextmenu({clientX,clientY,preventDefault(){}})
 for(let i=0;i<50;i++)tick()
 const rack=$('#rack')
 assert.equal(rack.children[0].word,'WINEGLASS')
 t.mock.timers.enable({apis:['setTimeout']})
 const tile=rack.children[0]
 tile.closest=()=>tile
 press(tile)
 t.mock.timers.tick(250)
 down('c')
 assert.ok($('#journal').open)
 t.mock.timers.tick(500)
 assert.deepEqual(rack.children.map(b=>b.word),['WINEGLASS'])
 $('#journal').close()
 press(tile)
 t.mock.timers.tick(500)
 assert.deepEqual(rack.children.map(b=>b.word),['WINE','GLASS'])
})

test('releasing a second direction resumes the first until travel',async t=>{
 const {world,down,up,tick}=await controls(t,'cinema')
 down('a')
 down('w')
 up('w')
 for(let i=0;i<5;i++)tick()
 assert.equal(world['aria-label'],'Engine Shed')
 down('a',true)
 for(let i=0;i<50;i++)tick()
 assert.equal(world['aria-label'],'Engine Shed')
 up('a')
})
