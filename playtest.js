import {exits,names} from './town-map.js'
import {center,anchor} from './town-geometry.js'
// Offline player adapter. Runs the game's actual controller and canvas, with
// a small substitute for DOM controls. Only persist player commands, never state.
import {createCanvas} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const args=process.argv.slice(2)
const report=args.includes('--report')
const [id='player',...actions]=args.filter(a=>a!=='--report')
if(!/^[a-z0-9_-]+$/i.test(id))throw Error('Use a short alphanumeric session name')
const prefix=join(tmpdir(),'wordsmith-'+id),log=prefix+'.json'
if(report&&(!existsSync(log)||actions.length))throw Error('Use --report with an existing session and no new actions')
const history=existsSync(log)?JSON.parse(readFileSync(log,'utf8')):[]
const world=createCanvas(480,320)
const controls=new Map()
function element(textContent=''){
 return {textContent,style:{},children:[],classList:{add(){}},animate(){},click(){this.onclick?.()},
  setAttribute(k,v){this[k]=v},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},
  open:false,showModal(){this.open=true},close(){this.open=false;this.onclose?.()}}
}
for(const k of ['titlePassword','getCode','passwordPanel','codeForm','codeTitle','code','passwordActions','copyCode','copyLink','codeStatus','closeCode','enterCode','loadGame','gameTitle','swing','scene','pointer','guide','speech','size','rack','effects','choices','goal','reminder','promise','leads','chapter','words','reset','journal','discoveries','found','remaining','progress','emptyBook','confirm','wedding','advance','cut','cast','vows','conversation','speaker','line','outcome','next','skip','accept']){
 controls.set('#'+k,element(k))
}
Object.assign(world,element(),{getBoundingClientRect:()=>({width:480,height:320,left:0,top:0})})
controls.set('#world',world)
controls.set('#film',createCanvas(480,320))
if(actions[0]?.startsWith('--state=')&&!history.length)history.push(actions.shift())
if(history[0]?.startsWith('--state='))globalThis.location={search:'?'+history[0].slice(2)}
const $=q=>q==='dialog[open]'?[...controls.values()].find(e=>e.open):controls.get(q)
globalThis.document={querySelector:$,createElement:t=>t==='canvas'?createCanvas(32,32):element()}
globalThis.OffscreenCanvas=function(w,h){return createCanvas(w,h)}
let frame,ms=0
Object.assign(globalThis,{onkeydown:null,onkeyup:null,onblur:null,requestAnimationFrame:f=>frame=f})
await import('./town.js')
const buttons=()=>['words','goal','swing'].map(k=>$('#'+k)).filter(b=>!b.hidden).concat($('#choices').children)
const words=()=>$('#rack').children
const text=b=>b.label||b.word||b['aria-label']||b.children.find(a=>typeof a==='string')||b.textContent
function status(b){
 if(!b.word)return text(b)
 const load=b.children.find(a=>a?.textContent?.startsWith('holds '))?.textContent
 return (b['aria-pressed']?'*':'')+text(b)+(load?' ('+load+')':'')
}
function inventoryButton(name){
 const key=name.toUpperCase()
 const matches=words().filter(b=>text(b).toUpperCase()===key||b.word===key)
 if(matches.length>1)throw Error('Choose a full label from the pack: '+matches.map(text).join(' | '))
 return matches[0]
}
const passages=()=>exits(Object.keys(names).find(room=>names[room]===world['aria-label']))
function tick(seconds){
 for(let i=0;i<Math.ceil(seconds*10);i++)frame(ms+=100)
}
tick(.1)
function play(action){
 if(action.startsWith('--state='))return
 const [verb,x,y]=action.toLowerCase().split(' ')
 if(verb==='wait'){tick(Math.max(0,Math.min(10,+x)));return}
 const modal=$('dialog[open]')
 if(modal===$('#passwordPanel')){
  if(verb==='back')modal.close()
  else if(verb==='load'){
   $('#enterCode').click()
   $('#code').value=action.slice(5)
   $('#codeForm').onsubmit({preventDefault(){}})
  }else throw Error('Use load PASSWORD or back')
  tick(.1);return
 }
 if(verb==='password'&&(!modal&&!$('#getCode').hidden||modal===$('#wedding')&&!$('#titlePassword').hidden)){
  $(modal?'#titlePassword':'#getCode').click()
  return
 }
 if(modal===$('#wedding')){
  if(action.toLowerCase()===$('#advance').textContent.toLowerCase()){$('#advance').click();tick(.1);return}
  if(verb==='skip'&&$('#cut').hidden)throw Error('Skip is unavailable')
  if(!['begin','next','continue','skip','done'].includes(verb))throw Error('Use next or skip')
  $(verb==='skip'?'#cut':'#advance').click();tick(.1);return
 }
 if(modal===$('#conversation')){
  if(!$('#accept').hidden){
   const yes=$('#accept').textContent.toLowerCase().split(' ')[0]
   if(verb===yes||verb==='stay'){
    $(verb===yes?'#accept':'#next').click();tick(2);return
   }
  }
  if(verb!=='next'&&verb!=='skip'&&verb!=='done')throw Error('Use next or skip')
  $(verb==='done'?'#next':'#'+verb).click()
  tick(.1)
  return
 }
 if(modal){
  if(verb!=='back')throw Error('Use back to close the dialog')
  modal.close();return
 }
 // Match inventory labels before interpreting commands.
 const exact=inventoryButton(action)
 if(exact){exact.click();tick(.1);return}
 if(verb==='icon'||verb==='right'&&!Number.isFinite(Number(x))){
  const name=action.slice(verb.length).trim().toUpperCase()
  const b=inventoryButton(name)
  if(!b)throw Error('Word unavailable: '+name)
  if(verb==='icon')b.onclick({target:b.children[0]})
  else b.oncontextmenu({preventDefault(){}})
  tick(.1)
 }else if(['click','right','hover'].includes(verb)){
  if(!Number.isFinite(Number(x))||!Number.isFinite(Number(y)))throw Error('Expected pixel coordinates')
  const e={clientX:Number(x)/2,clientY:Number(y)/2,preventDefault(){}}
  world.onpointermove(e)
  if(verb==='hover')return
  const cursor=world.style.cursor
  if(verb==='click')world.onclick(e)
  else world.oncontextmenu(e)
  tick(3.8)
  return cursor
 }else if(verb==='holdkey'){
  const press=repeat=>onkeydown({key:x,repeat,preventDefault(){}})
  press(false)
  tick(.4)
  for(let i=0;i<30;i++){press(true);tick(.05)}
  onkeyup({key:x})
  tick(.3)
 }else if(verb==='shortcut'){
  onkeydown({key:'Meta',metaKey:true})
  onkeydown({key:'Shift',metaKey:true,shiftKey:true})
  onkeydown({key:'4',metaKey:true,shiftKey:true})
  world.onpointerleave()
  onblur()
 }else if(verb==='esc')onkeydown({key:'Escape'})
 else{
  const gate=passages().find(e=>e.d.toLowerCase()===action.toLowerCase()||e.to===action.toLowerCase())
  if(gate){
   const [x,y]=gate.fixture?anchor(Object.keys(names).find(room=>names[room]===world['aria-label']),gate.n):center(gate.n)
   return play('click '+x*2+' '+y*2)
  }
  const match=buttons().find(b=>text(b).toLowerCase()===action.toLowerCase())
  if(!match||match.disabled)throw Error('Control unavailable: '+action)
  match.click();tick(.1)
 }
}
// Review the visible pack after each command, ignoring selection changes.
// Capture fresh messages so a lingering refusal isn't counted on later clicks.
function inventoryReport(){
 const pack=()=>new Map(words().map(b=>[b.key,status(b).replace(/^\*/,'')]))
 let speech=$('#speech').textContent,refused=false
 Object.defineProperty($('#speech'),'textContent',{
  get(){return speech},
  set(v){speech=v;if(/pockets full/i.test(v))refused=true}
 })
 const result={actions:history.length,pickupsBeforeUse:0,firstUse:null,firstWorldUse:null,peakPack:0,fullRefusals:[],placements:[],events:[]}
 for(const [index,action] of history.entries()){
  const step=index+1,before=pack()
  const rightWord=/^right (?![0-9])/i.test(action)
  const wordClick=!!inventoryButton(action)||/^(?:join$|put in$|icon )/i.test(action)
  refused=false
  const cursor=play(action)
  const after=pack()
  result.peakPack=Math.max(result.peakPack,after.size)
  if(refused)result.fullRefusals.push(step)
  const removed=[...before.keys()].filter(w=>!after.has(w))
  const changed=[...after.keys()].filter(w=>after.get(w)!==before.get(w))
  if(!removed.length&&!changed.length)continue
  let kind
  if(/^click /i.test(action)&&removed.length===1&&cursor==='default'&&!changed.length){kind='place';result.placements.push(step)}
  else if(rightWord||wordClick){
   const edit=rightWord?removed.length===1:removed.length===2
   kind=edit?'edit':'transfer'
   result.firstUse??=step
  }else if(!removed.length&&after.size>before.size){
   kind='pickup'
   if(!result.firstUse)result.pickupsBeforeUse+=after.size-before.size
  }else{
   kind='use'
   result.firstUse??=step
   result.firstWorldUse??=step
  }
  result.events.push({step,kind,action,pack:[...after.values()]})
 }
 return result
}
if(report)console.log(JSON.stringify(inventoryReport(),null,2))
else run()

function run(){
 for(const a of history)play(a)
 let rejected
 for(const a of actions){
  try{play(a);history.push(a)}catch(e){rejected=e.message;break}
 }
 writeFileSync(log,JSON.stringify(history))
 const transcript=[],captions=[]
 const print=(...args)=>transcript.push(args)
 function caption(...args){
  print(...args)
  captions.push(args.join(' '))
 }
 describe(print,caption)
 const image=prefix+'.png'
 writeFileSync(image,snapshot(captions))
 console.log(image)
 if(rejected)console.log(rejected)
 for(const args of transcript)console.log(...args)
}

// Keep the scene at the original scale and origin for pointer commands.
function snapshot(captions){
 const font='22px sans-serif',measure=world.getContext('2d')
 measure.save()
 measure.font=font
 const rows=[]
 for(const text of captions){
  let row=''
  for(const word of text.trim().split(/\s+/)){
   const next=row?row+' '+word:word
   if(measure.measureText(next).width>912&&row){
    rows.push(row)
    row=word
   }else row=next
  }
  if(row)rows.push(row)
 }
 measure.restore()
 const out=createCanvas(960,640+24+32*rows.length)
 const ctx=out.getContext('2d')
 ctx.imageSmoothingEnabled=false
 ctx.drawImage($('#wedding').open?$('#film'):world,0,0,960,640)
 ctx.fillStyle='#192532'
 ctx.fillRect(0,640,960,out.height-640)
 ctx.font=font
 rows.forEach((row,i)=>{
  ctx.fillStyle=row.startsWith('Controls:')?'#ffd282':'#fff7dd'
  ctx.fillText(row,24,676+32*i,912)
 })
 return out.toBuffer('image/png')
}

function describe(print,caption){
 if($('#passwordPanel').open){
  print($('#codeTitle').textContent,$('#code').value)
  if($('#codeStatus').textContent)print($('#codeStatus').textContent)
  caption('Controls: load PASSWORD | Back')
  return
 }
 if($('#wedding').open){
  if($('#advance').textContent==='Play')caption($('#wedding')['aria-label'])
  else caption($('#cast').textContent,$('#vows').textContent)
  caption('Controls:', $('#advance').textContent,!$('#titlePassword').hidden?'| Password':$('#cut').hidden?'':'| Skip')
  return
 }
 print($('#gameTitle').textContent)
 print('Pack:',words().map(status).join(' | ')||'—')
 if($('#conversation').open){
  caption($('#speaker').textContent+' — '+$('#line').textContent)
  if(!$('#outcome').hidden)caption($('#outcome').textContent)
  const next=$('#next').textContent.replace(' ▸','')+($('#accept').hidden?'':' | '+$('#accept').textContent)
  caption('Controls: '+next+($('#skip').hidden?'':' | Skip'))
  return
 }
 if($('dialog[open]')){
  if($('#reminder').open){caption($('#promise').textContent);for(const li of $('#leads').children)caption(li.textContent)}
  if($('#journal').open)print($('#chapter').textContent,$('#found').textContent,$('#remaining').textContent,$('#discoveries').children.map(row=>row.children[1].textContent))
  caption('Controls: Back')
  return
 }
 print(world['aria-label'],'|',passages().map(e=>e.d).join('   '))
 if(!$('#choices').children.length)caption($('#speech').textContent)
 caption($('#guide').textContent)
 caption('Controls:',buttons().map(b=>status(b)+(b.disabled?' [disabled]':'')).join(' | '))
 if($('#pointer').style.visibility==='visible')print('Hover:', $('#pointer').textContent)
}
