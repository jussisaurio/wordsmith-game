import {playtestDOM} from './playtest-dom.js'
import {rooms,edges} from './venice-map.js'
import {exits,names} from './town-map.js'
import {center,anchor} from './town-geometry.js'
// Offline player adapter. Runs the game's actual controller and canvas, with
// a small substitute for DOM controls. Only persist player commands, never state.
import {createCanvas} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const args=process.argv.slice(2)
const context=args[2]==='--context'?args[3]:null
if(args[2]==='--context'&&(!context||args.length!==4||args[1]!=='--state='+(await import('./tools/voyage.js')).checkpointFor(args[0])))
 throw Error('Use node tools/capture-context.js [checkpoint] [directory]')
const report=args.includes('--report')
const paintAll=process.env.WORDSMITH_PAINT_ALL==='1'
const fps=Number(process.env.WORDSMITH_FPS??10)
if(!Number.isInteger(fps)||fps<10||fps>240)throw Error('Use an integer WORDSMITH_FPS between 10 and 240')
const [id='player',...actions]=args.filter(a=>a!=='--report')
if(!/^[a-z0-9_-]+$/i.test(id))throw Error('Use a short alphanumeric session name')
const prefix=join(tmpdir(),'wordsmith-'+id),log=prefix+'.json'
if(report&&(!existsSync(log)||actions.length))throw Error('Use --report with an existing session and no new actions')
const history=!context&&existsSync(log)?JSON.parse(readFileSync(log,'utf8')):[]
if(actions[0]?.startsWith('--state=')&&!history.length)history.push(actions.shift())
if(history[0]?.startsWith('--state='))globalThis.location={search:'?'+history[0].slice(2)}
const {world,$,document,OffscreenCanvas}=playtestDOM()
let frame,ms=0
Object.assign(globalThis,{document,OffscreenCanvas,onkeydown:null,onkeyup:null,onblur:null,requestAnimationFrame:f=>frame=f})
const revision=context?(await import('./tools/review-context.js')).contextRevision():null
await import('./town.js')
const buttons=()=>['words','goal','swing','undo'].map(k=>$('#'+k)).filter(b=>!b.hidden).concat($('#choices').children)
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
function passages(){
 const room=Object.values(rooms).find(r=>r.name===world['aria-label'])
 if(room)return Object.entries(edges).filter(([key])=>room[key]).map(([d,n])=>({d,n,to:room[d]}))
 return exits(Object.keys(names).find(room=>names[room]===world['aria-label']))
}
function tick(seconds,paintLast=true){
 // Keep every simulation step, including fractional key repeats. Paint at
 // command boundaries so the next pointer event sees the current tow sprite.
 const start=ms,duration=Math.round(seconds*1000)
 // Derive deadlines from the start to avoid drifting by a fractional frame.
 // Always land exactly on the command boundary, including short key taps.
 const count=Math.ceil(duration*fps/1000)
 for(let i=1;i<=count;i++){
  ms=start+(i===count?duration:i*1000/fps)
  // A walk can open a film between motion samples. The capture loop
  // reads its canvas immediately on return, even on a skipped walk frame.
  frame(ms,paintAll||i===count&&(paintLast||$('#wedding').open))
 }
}
tick(.1)
function play(action,settle=3.8){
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
 if(modal===$('#reminder')){
  const control=$('#leads').children.flatMap(li=>Array.from(li.children)).find(b=>text(b)===action)
  if(control){control.click();tick(.1);return}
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
  tick(settle)
  return cursor
 }else if(verb==='holdkey'){
  const press=repeat=>onkeydown({key:x,repeat,preventDefault(){}})
  press(false)
  tick(.4,false)
  for(let i=0;i<30;i++){press(true);tick(.05,false)}
  onkeyup({key:x})
  tick(.3)
 }else if(verb==='shortcut'){
  onkeydown({key:'Meta',metaKey:true})
  onkeydown({key:'Shift',metaKey:true,shiftKey:true})
  onkeydown({key:'4',metaKey:true,shiftKey:true})
  world.onpointerleave()
  onblur()
 }else if(verb==='esc')onkeydown({key:'Escape',preventDefault(){}})
 else{
  const gate=passages().find(e=>e.d.toLowerCase()===action.toLowerCase()||e.to===action.toLowerCase())
  if(gate){
   const [x,y]=gate.fixture?anchor(Object.keys(names).find(room=>names[room]===world['aria-label']),gate.n):center(gate.n)
   return play('click '+x*2+' '+y*2,settle)
  }
  const match=buttons().find(b=>text(b).toLowerCase()===action.toLowerCase())
  if(!match||match.disabled)throw Error('Control unavailable: '+action)
  match.click();tick(.1)
 }
}
// Review the visible pack after each command, ignoring selection changes.
function inventoryReport(){
 const pack=()=>new Map(words().map(b=>[b.key,status(b).replace(/^\*/,'')]))
 const result={actions:history.length,pickupsBeforeUse:0,firstUse:null,firstWorldUse:null,peakPack:0,placements:[],events:[],transitions:[]}
 for(const [index,action] of history.entries()){
  const step=index+1,before=pack()
  const rightWord=/^right (?![0-9])/i.test(action)
  const wordClick=!!inventoryButton(action)||/^(?:join$|put in$|icon )/i.test(action)
  const balance=$('#gameTitle').textContent
  const cursor=play(action)
  if(balance!==$('#gameTitle').textContent)result.transitions.push({step,before:balance,after:$('#gameTitle').textContent})
  const after=pack()
  result.peakPack=Math.max(result.peakPack,after.size)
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
 result.atHandoff=world['aria-label']===rooms.quay.name&&!$('dialog[open]')
 return result
}
if(context){
 const {captureContext}=await import('./tools/capture-context.js')
 captureContext({$,world,play,tick,now:()=>ms,route:id,dir:context,revision})
}else if(report)console.log(JSON.stringify(inventoryReport(),null,2))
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
  if($('#reminder').open){caption($('#promise').textContent);for(const li of $('#leads').children)caption(li.textContent||li.children[0]?.textContent)}
  if($('#journal').open)print($('#chapter').textContent,$('#found').textContent,$('#remaining').textContent,$('#discoveries').children.map(row=>row.children[1].textContent))
  caption('Controls: Back')
  return
 }
 print(world['aria-label'],'|',passages().map(e=>e.d).join('   '))
 if(!$('#choices').children.length||$('#choices').className==='rearrange')caption($('#speech').textContent)
 caption($('#guide').textContent)
 caption('Controls:',buttons().map(b=>status(b)+(b.disabled?' [disabled]':'')).join(' | '))
 if($('#pointer').style.visibility==='visible')print('Hover:', $('#pointer').textContent)
}
