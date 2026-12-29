import test from 'node:test'
import assert from 'node:assert/strict'
import {anchor,sites} from './town-geometry.js'
import {playtestDOM} from './playtest-dom.js'
import {Venice} from './venice-engine.js'
import {encodeVenice} from './venice-password.js'

// Include the document listeners to exercise overlapping browser inputs.
async function controls(t,room,reduced=false){
 const {world,$,document,OffscreenCanvas}=playtestDOM(),events={}
 document.body=document.createElement('body')
 document.addEventListener=(name,fn)=>(events[name]??=[]).push(fn)
 let frame,ms=0
 const location=room instanceof URL?room:new URL('?state='+encodeURIComponent(room),'https://example.org/game/')
 const globals={matchMedia:()=>({matches:reduced}),document,OffscreenCanvas,window:{addEventListener(){}},location,
  requestAnimationFrame:fn=>frame=fn,onkeydown:null,onkeyup:null,onblur:null}
 for(const [key,value] of Object.entries(globals)){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{configurable:true,writable:true,value})
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key])
 }
 await import('./town.js?test='+encodeURIComponent(t.name))
 const tick=(paint=false)=>frame(ms+=50,paint)
 tick()
 return {$,world,tick,body:document.body,down:(key,repeat=false)=>onkeydown({key,repeat,preventDefault(){}}),
  up:key=>onkeyup({key}),press:target=>events.pointerdown.forEach(fn=>fn({target,isPrimary:true,button:0,pointerId:1}))}
}

test('a Venice password link carries the preview opt-in and resumes the same game',async t=>{
 const code=encodeVenice(new Venice())
 const {$}=await controls(t,new URL('https://example.org/game/?venice=1#password='+code))
 assert.equal(document.title,'Wordsmith · Venice')
 assert.equal($('#getCode').hidden,false)
 $('#getCode').click()
 assert.equal($('#code').value,code)
 // Capture the link without writing to the system clipboard.
 let copied
 const original=Object.getOwnPropertyDescriptor(navigator,'clipboard')
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{copied=text}},configurable:true})
 t.after(()=>original?Object.defineProperty(navigator,'clipboard',original):delete navigator.clipboard)
 await $('#copyLink').onclick()
 assert.equal(copied,location.href)
})

test('a fragment alone cannot enable Venice through a public game link',async t=>{
 const code=encodeVenice(new Venice())
 const {$}=await controls(t,new URL('https://example.org/game/#password='+code))
 assert.notEqual(document.title,'Wordsmith · Venice')
 assert.equal($('#passwordPanel').open,true)
 assert.ok($('#codeStatus').textContent)
 assert.equal($('#code').readOnly,false)
})

function takeWineglass({world,$,tick}){
 const [clientX,clientY]=anchor('veniceEast',sites.veniceEast.drinks)
 world.onclick({clientX,clientY})
 for(let i=0;i<50;i++)tick()
 const rack=$('#rack')
 assert.equal(rack.children[0].word,'WINEGLASS')
 return rack
}

test('dialog and focus changes cancel rack holds without losing the item',async t=>{
 const ui=await controls(t,'hotel')
 const {$,body,down,press}=ui,rack=takeWineglass(ui)
 t.mock.timers.enable({apis:['setTimeout']})
 assert.equal(body.children.filter(b=>b.id==='carried').length,1)
 for(const interrupt of [()=>down('c'),()=>$('#goal').click(),()=>$('#getCode').click(),()=>$('#reset').click(),()=>onblur()]){
  const tile=rack.children[0]
  tile.closest=()=>tile
  press(tile)
  t.mock.timers.tick(250)
  interrupt()
  $('dialog[open]')?.close()
  t.mock.timers.tick(500)
  assert.deepEqual(rack.children.map(b=>b.word),['WINEGLASS'])
 }
 press(rack.children[0])
 t.mock.timers.tick(500)
 assert.deepEqual(rack.children.map(b=>b.word),['WINE','GLASS'])
})

test('muted refusals mark the attempted fixture, then clear',async t=>{
 const ui=await controls(t,'hotel',true)
 const {$,world,tick}=ui
 $('#effects').click()
 const rack=takeWineglass(ui)
 let recoil=0
 rack.animate=()=>recoil++
 rack.children[0].oncontextmenu({preventDefault(){}})
 rack.children[0].oncontextmenu({preventDefault(){}})
 assert.equal(recoil,1)
 rack.children[0].click()
 const [clientX,clientY]=anchor('veniceEast',sites.veniceEast.coatHook)
 world.onclick({clientX,clientY})
 const corner=()=>Array.from(world.getContext('2d').getImageData(clientX-14,clientY-14,1,1).data)
 const rejected=[255,152,119,255]
 for(let i=0;i<50;i++){
  tick(true)
  if(corner().every((v,k)=>v===rejected[k]))break
 }
 assert.deepEqual(corner(),rejected)
 for(let i=0;i<7;i++)tick()
 tick(true)
 assert.notDeepEqual(corner(),rejected)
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

test('after entering a password holds act on the restored inventory',async t=>{
 const ui=await controls(t,'hotel')
 const {$,press}=ui
 $('#getCode').click()
 const code=$('#code').value
 $('#enterCode').click()
 $('#code').value=code
 $('#codeForm').onsubmit({preventDefault(){}})
 assert.equal($('#passwordPanel').open,false)
 const rack=takeWineglass(ui)
 t.mock.timers.enable({apis:['setTimeout']})
 const tile=rack.children[0]
 tile.closest=()=>tile
 press(tile)
 t.mock.timers.tick(500)
 assert.deepEqual(rack.children.map(b=>b.word),['WINE','GLASS'])
})

test('restarting Venice retains forced touch controls without the old checkpoint',async t=>{
 const url=new URL('https://example.org/game/?state=venice&pad=1#password='+encodeVenice(new Venice()))
 const {$}=await controls(t,url)
 globalThis.location={pathname:url.pathname,search:url.search,set href(path){url.href=new URL(path,url).href}}
 $('#confirm').returnValue='restart'
 $('#confirm').onclose()
 assert.equal(url.searchParams.get('pad'),'1')
 assert.equal(url.searchParams.get('state'),'venice')
 assert.equal(url.hash,'')
})
