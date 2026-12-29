import {pixelGrid} from './pixel-grid.js'
import {rackScroll} from './rack-scroll.js'
import {watchPixelDensity} from './pixel-display.js'
import {movementKeys} from './movement-keys.js'
import {drawRack,drawChoices,showJournal} from './inventory-view.js'
import {decodeVenice} from './venice-password.js'
import {veniceScore} from './venice-sound.js'
import {openVenice} from './venice.js'
import {inRailway} from './rail-story.js'
import {Departure,drawDeparture} from './departure.js'
import {checkpoint} from './town-checkpoints.js'
import {encodePassword,decodePassword} from './password.js'
import {passwordPanel,passwordFromLink,venicePreview} from './password-panel.js'
import {drawExposure} from './exposure-scene.js'
import {storyGoal,playerIdentity,substituted,replacement} from './wedding-cast.js'
import {drawTitle} from './title-art.js'
import {Title,Wedding,Exposure} from './wedding.js'
import {drawWedding} from './wedding-scene.js'
import {weddingSound} from './wedding-sound.js'
import {journal} from './town-journal.js'
import {createFoley} from './town-foley.js'
import {TownSession} from './town-interactions.js'
import {goalReminder} from './town-goals.js'
import {exits,names,sites,passageAt,siteAt} from './town-map.js'
import {draw,drawPortrait,active,identify,inspectable,hit,anchor} from './town-view.js'
import {drawItem} from './item-art.js'
import {opening,inspectionAside,titles,itemLabel} from './town-lines.js'
import {speak,hush} from './npc-voice.js'
import {recoil} from './rejection.js'
import {gestures,worldGestures} from './town-gestures.js'
let lagoon
const $=q=>document.querySelector(q),canvas=$('#world'),ctx=pixelGrid(canvas)
watchPixelDensity(globalThis,document.documentElement,canvas,$('#film'))
if(document.documentElement)rackScroll($('#rack'),$('#rackPager'))
ctx.imageSmoothingEnabled=false
const query=new URLSearchParams(globalThis.location?.search)
const veniceEnabled=venicePreview(query)
const runPath=()=>location.pathname+(veniceEnabled?'?venice=1':'')
const departure=options=>new Departure({...options,venice:veniceEnabled})
function restore(code){
 const name=code.toLowerCase()
 if(!veniceEnabled&&(name==='venice'||code.startsWith('V1.')))return null
 if(code.startsWith('V1.')){
  const saved=decodeVenice(code)
  return saved?{venice:true,saved}:null
 }
 if(name==='venice')return {venice:true}
 if(/^[a-z]+$/.test(name)){
  const state=checkpoint(name)
  return state?{state,name}:null
 }
 try{return {state:decodePassword(code)}}catch{return null}
}
const linked=passwordFromLink(globalThis.location?.hash??'')
const requested=linked??query.get('state')
const initial=requested?restore(requested):null
const preview=initial?.state
let book=journal(initial?.name?null:undefined)
let session=new TownSession(preview??undefined,renderEvent),s=session.state
const held=movementKeys()
let t=0,until=0,film,previous=0,room,ending=s.ending
let v={reduceMotion:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,mode:'',word:null,from:s.pos,face:'up',last:-1,hover:-1,talk:null,focus:null}
const chat=$('#conversation')
const foley=createFoley(),effects=$('#effects')
let audible=true
for(const type of ['pointerdown','keydown','click'])document.addEventListener?.(type,foley.unlock,true)
effects.onclick=()=>{
 audible=!audible
 effects.setAttribute('aria-pressed',String(audible))
 effects.title=(audible?'Mute':'Enable')+' sound effects and voices'
 foley.mute(!audible)
 if(audible)foley.play('select')
 else hush()
}
let speech=null,page=0
function revealExchange(){
 const cue=v.pendingExchange
 if(!cue)return
 v.pendingExchange=null
 if(speech.motion)v.motion={room:s.room,n:v.talk,kind:speech.motion,time:t}
 hud()
 return cue.given?cue.given+' → '+cue.received:'+'+cue.received
}
function showLine(){
 const caption=page===speech.exchange?.page?revealExchange():speech.outcome?.text
 $('#outcome').textContent=caption??''
 $('#outcome').hidden=!caption
 const line=speech.lines[page]
 const actor=speech.actors?.[page]??speech
 if(!lagoon)v.speaking=sites[s.room][actor.id]??-1
 $('#speaker').textContent=lagoon?actor.speaker:actor.id==='hero'?playerIdentity(s).title:
  replacement(actor.id,substituted(s))??actor.speaker
 $('#line').textContent=line
 $('#line').setAttribute('data-quoted',String(/^“.*”$/s.test(line)))
 const last=page+1===speech.lines.length
 const offer=last&&speech.offer
 $('#next').textContent=last?(offer?.decline??'Done'):'Next ▸'
 $('#accept').hidden=!offer
 $('#accept').textContent=offer?.label??''
 $('#skip').hidden=speech.lines.length===1
 if(audible&&!speech.silent)speak(actor.id,line)
}
function endChat(accept=false){
 if(accept!==true)session.declineOffer()
 const skipped=revealExchange()
 hush();speech=null;v.talk=null;v.speaking=null;chat.close()
 if(skipped)say(skipped)
}
$('#next').onclick=()=>++page<speech.lines.length?showLine():endChat()
$('#skip').onclick=endChat
$('#accept').onclick=()=>{
 const offer=speech?.offer
 if(!offer)return
 endChat(true)
 session.acceptOffer()
}
chat.oncancel=e=>{e.preventDefault();endChat()}
chat.onclick=e=>{if(e.target.closest('.chat'))$('#next').click()}
function say(text,duration=6){
 frozen=false
 glance=null
 if(text?.lines?.length===0){
  if(text.offer)text={...text,lines:['…'],silent:true}
  else text=text.exchange?.received??text.outcome?.text??''
 }
 const conversation=text?.lines
 $('#speech').textContent=conversation?'':text||''
 until=!conversation&&text?t+duration:0
 if(conversation){
  releaseControls();session.stop()
  v.pendingExchange=text.exchange
  if(text.exchange)v.motion=null
  speech=text;page=0;v.talk=lagoon?null:sites[s.room][text.id]
  if(!chat.open)chat.showModal()
  showLine()
 }
}
function playAudio(event){
 if(event.effect)foley.play(event.effect)
}
function renderEvent(event){
 playAudio(event)
 if(event.type==='clippings'){
  if(!v.reduceMotion)for(const n of event.tiles)v.clippings.push({n,start:t})
  return
 }
 if(event.type==='sound')return
 if(event.type==='process'||event.type==='result'||event.type==='selection')book.observe(s)
 if(event.type==='process'&&session.pending)return
 if(event.type==='step'){
  v.voyage=null
  v.from=event.from;v.last=t;v.wrap=event.wrap;v.stepDuration=event.duration
  v.face=session.face
  return
 }
 if(room!==s.room){
  const gate=exits(room).find(e=>e.to===s.room)
  navigate()
  if(gate?.fixture&&!gate.interior&&!v.reduceMotion)v.voyage={time:t,east:gate.d==='E'}
 }
 if(!ending&&s.ending){
  ending=s.ending
  playSequence(new Wedding(s.ending))
 }else if(event.result?.sequence){
  playSequence(event.result.sequence==='departure'?departure(event.result):new Exposure(event.result.subject,event.result.sequence==='portrait',event.result.origin))
 }else if(event.type==='result'){
  if(event.result?.motion&&!event.result.exchange){
   v.motion={room:s.room,n:event.n,kind:event.result.motion,tool:event.result.tool,operation:event.result,time:t}
   say(event.result.lines?event.result:event.result.text??'')
   hud()
   return
  }
  if(event.result===false){
   if(event.n!=null)v.rebuff={n:event.n,time:t}
   else recoil($('#rack'),v.reduceMotion)
  }
  say(event.result?.record||event.result===true?'':event.reason??event.result)
 }
 hud()
}
function hud(){
 if(v.pendingExchange)return
 $('#swing').hidden=!session.canSwing
 $('#words').hidden=session.canSwing
 $('#getCode').hidden=session.canSwing
 v.overSprite=null
 const rack=$('#rack')
 const items=session.inventory
 $('#size').textContent=items.length+(items.length===1?' word':' words')
 $('#size').hidden=!items.length
 const paint=(c,word,load,subject)=>drawItem(c,s,word,0,load,null,subject)
 drawRack(rack,items,{paint,title:itemLabel,select:id=>session.select(id),separate:id=>session.separate(id)})
 drawChoices($('#choices'),session.outcomes,paint,key=>session.resolve(key))
 v.itemId=session.selected
 v.word=session.selectedWord
 updatePointer()
}
function updateTitle(state=s){
 const {title}=playerIdentity(state)
 $('#gameTitle').textContent=title
 document.title=title+' · For Better or Batter'
}
function navigate(){
 v.clippings=[]
 v.voyage=null
 const wasDark=room==='darkroom',wasRail=inRailway(room)
 room=s.room
 book.observe(s)
 if(room==='darkroom'||substituted(s))weddingSound('quiet')
 else if(wasDark&&!inRailway(room))weddingSound('reset')
 else if(inRailway(room)&&!wasDark&&!wasRail)weddingSound('station')
 canvas.setAttribute('aria-label',names[s.room])
 v.hover=-1;v.talk=null;v.rebuff=null;v.motion=null;v.from=s.pos;v.last=-1;v.wrap=null;releaseControls()
 hud()
}
const guides={
 sword:'Swing your sword with X or Space',
 explore:'Tap to walk, take or interact',
 carrying:'Drag a word or select it and tap a target · Hold a compound to split it',
 selected:'Tap a target to use or place · Tap the selected word to cancel',
 split:'Tap a target to use or place · Hold the selected word to split it',
 unpack:'Tap a target to use or place · Hold the selected word to empty it',
 detach:'Tap to operate · Hold to detach',
 choose:'Pick the result you want',
 drag:'Release over another word or a spot in the world'
}
function updatePointer(){
 const tip=$('#pointer')
 const text=v.overSprite?.label||(v.hover<0?'':identify(s,v.hover,v.mode))
 tip.style.visibility=text&&!s.record?'visible':'hidden'
 const movable=!v.mode&&!session.selected&&v.hover>=0&&session.source(v.hover)
 const mode=v.mode?'drag':movable&&session.detachable(v.hover)?'detach':session.controlMode
 if(v.guide!==mode){v.guide=mode;$('#guide').textContent=guides[mode]}
 const next=movable?v.hover:null
 if(v.lift!==next){v.lift=next;v.liftStart=t}
 canvas.style.cursor=v.mode?'grabbing':movable||v.overSprite?'grab':v.hover>=0&&(active(s,v.hover)||passageAt(s.room,v.hover))?'pointer':'default'
 if(!text)return
 const [x,y]=v.overSprite?[v.carriedSprite.x,v.carriedSprite.y-14]:anchor(s.room,v.hover)
 tip.textContent=text
 tip.style.left=Math.max(9,Math.min(91,x/4.8))+'%'
 tip.style.top=Math.max(24,y-26)/3.2+'%'
}
function point(e){
 const r=canvas.getBoundingClientRect()
 return [480*(e.clientX-r.left)/r.width,320*(e.clientY-r.top)/r.height]
}
const cell=e=>hit(s,...point(e))
// The carried sprite and its rack tile share one input target. Give the
// underlying scene priority when aiming at a fixture or a loose object.
function rackAt(e){
 const sprite=v.carriedSprite
 if(!sprite||v.mode||session.selected||active(s,cell(e))||passageAt(s.room,cell(e)))return
 const [x,y]=point(e)
 if(Math.abs(x-sprite.x)>15||y<sprite.y-35||y>sprite.y+16)return
 return [...$('#rack').children].find(b=>b.key===sprite.id)
}
function hover(e){
 if(!shortcut(e)&&!e.shiftKey&&document.hasFocus?.()!==false)frozen=false
 v.hover=cell(e);v.overSprite=rackAt(e);updatePointer()
}
canvas.onpointerdown=e=>{if(e.pointerType==='touch')hover(e)}
canvas.onpointermove=hover
canvas.onpointerleave=()=>{v.hover=-1;v.overSprite=null;updatePointer()}
canvas.onclick=e=>{
 const b=rackAt(e)
 if(b)session.select(b.key)
 else session.target(cell(e))
}
canvas.oncontextmenu=e=>{
 e.preventDefault()
 const b=rackAt(e)
 if(b)session.separate(b.key)
 else session.target(cell(e),'hold')
}
const cancelDrag=gestures({enabled:()=>!$('dialog[open]'),canvas,cell,rackAt,
 ...worldGestures(session),
 preview:(word,n,id)=>{v.itemId=id??session.selected;v.overSprite=null;v.mode=word?'place':'';v.word=word||session.selectedWord;v.hover=n;updatePointer()}
})
function releaseControls(){
 if(lagoon)return lagoon.releaseControls()
 cancelDrag()
 held.clear()
 session.move(null)
}
$('#goal').onclick=()=>{
 releaseControls()
 const {goal,notes}=goalReminder(s)
 $('#promise').textContent=goal
 $('#leads').replaceChildren(...notes.map(note=>{
  const li=document.createElement('li')
  li.textContent=note
  return li
 }))
 $('#leads').hidden=!notes.length
 $('#reminder').showModal()
}
$('#words').onclick=()=>{
 if(session.canSwing)return
 releaseControls()
 showJournal(book.title,book.read(),(c,word)=>drawItem(c,s,word,0))
}
$('#reset').onclick=()=>{releaseControls();$('#confirm').returnValue='';$('#confirm').showModal()}
$('#confirm').onclose=()=>{
 if($('#confirm').returnValue!=='restart')return
 replaceRun(null)
}
const wedding=$('#wedding'),screen=pixelGrid($('#film'))
screen.imageSmoothingEnabled=false
function showTitle(){
 playSequence(new Title(playerIdentity(s)))
}
function playSequence(sequence){
 releaseControls();session.stop();say('')
 film=sequence
 wedding.setAttribute('data-title',String(film instanceof Title))
 wedding.setAttribute('aria-label',film.identity?.title??(film instanceof Departure?'Train journey':film instanceof Exposure?'The darkroom':'Pip’s wedding'))
 wedding.showModal()
 showBeat()
}
function drawSequence(){
 const render=film instanceof Title?drawTitle:film instanceof Departure?drawDeparture:film instanceof Exposure?drawExposure:drawWedding
 render(screen,film,t,v.reduceMotion,s)
}
function showBeat(paint=true){
 hush()
 const beat=film.beat
 if(!beat){
  const captured=film instanceof Exposure,departing=film instanceof Departure,title=film instanceof Title
  film=null;wedding.close();updateTitle()
  if(title)return say(substituted(s)?'':opening)
  if(departing){
   if(!s.departed)return
   if(veniceEnabled)enterVenice()
   else{
    session.returnToPlatform()
    weddingSound('station')
    say('Back before departure.')
   }
   return
  }
  if(captured){if(room==='station')weddingSound('station');return}
  weddingSound('quiet')
  showTitle()
  return
 }
 const {id,line,cue,shot,card}=beat
 wedding.setAttribute('data-card',card?'true':'false')
 $('#cut').hidden=!!card||shot==='title'
 $('#titlePassword').hidden=shot!=='title'||session.canSwing
 if(beat.revealIdentity)updateTitle()
 if(cue)weddingSound(cue)
 if(veniceEnabled&&film instanceof Departure)veniceScore(shot,film)
 if(audible&&line)speak(id,line)
 $('#cast').textContent=titles[id]??id??''
 $('#vows').textContent=card||line||(shot==='ready'?'For Better or Batter':'')
 $('#advance').textContent=card?'Return to Silver Junction':shot==='ready'?'Begin ▸':shot==='title'?'Play':'Next ▸'
 if(paint)drawSequence()
}
$('#advance').onclick=()=>{if(film){film.next();showBeat()}}
$('#cut').onclick=()=>{if(film){film.skip();showBeat()}}
wedding.oncancel=e=>{e.preventDefault();if(!$('#cut').hidden)$('#cut').click()}
wedding.onclick=e=>{if($('#cut').hidden||e.target===wedding||e.target.closest?.('button'))return;$('#advance').click()}
function swing(){
 if(!film&&!v.mode&&!$('dialog[open]'))session.swing()
}
$('#swing').onclick=swing
function shortcut(e){
 return e.ctrlKey||e.metaKey||e.altKey||['Shift','Control','Alt','Meta'].includes(e.key)
}
onkeydown=e=>{
 if(shortcut(e)){freezeCaption();return}
 frozen=false
 input='keyboard'
 if(lagoon)return lagoon.keydown(e)
 if($('dialog[open]')||e.repeat&&v.voyage)return
 const k=e.key.toLowerCase()
 if(held.press(e,session))return
 if(session.canSwing&&(k===' '||k==='x')){
  e.preventDefault()
  if(!e.repeat)swing()
  return
 }
 if(e.repeat)return
 if(k==='escape'){releaseControls();session.cancel();hud()}
 if(k==='x')session.separate()
 if(k==='c'||k==='m')$('#words').click()
 if(k==='e'){
  const n=session.nearby()
  if(n!==undefined)session.target(n,e.shiftKey?'hold':undefined)
 }
}
onkeyup=e=>lagoon?lagoon.keyup(e):held.release(e,session)
onblur=()=>{freezeCaption();pressing=false;releaseControls();if(!lagoon)session.pause()}
// Asides borrow an idle strip. Never queue a timer that could replace a
// result, outlive its item, or fire after the player changes rooms.
let glance=null,input='mouse',pressing=false,frozen=false
// System shortcuts can steal focus and the pointer. Keep the current
// caption until ordinary game input resumes, even after modifier keyup.
function freezeCaption(){
 if(glance?.shown||until)frozen=true
}
for(const name of ['pointermove','pointerdown','pointerup','pointercancel']){
 document.addEventListener?.(name,e=>{
  if(name==='pointermove'&&(shortcut(e)||e.shiftKey||document.hasFocus?.()===false))return
  if(name==='pointermove'||name==='pointerdown')frozen=false
  input=e.pointerType||'mouse'
  if(name==='pointerdown')pressing=true
  if(name==='pointerup'||name==='pointercancel')pressing=false
 },true)
}
function inspected(){
 if(pressing||document.hidden||document.hasFocus?.()===false)return
 const world=input!=='touch'&&input!=='keyboard'
 const button=input==='keyboard'?document.activeElement:world&&($('#rack button:hover')||(!lagoon&&v.overSprite))
 if(lagoon)return lagoon.inspect(button?.key,world)
 if(v.mode||session.pending||session.path||held.active||v.voyage||film)return
 if(session.selected)return s.world.carried(session.selected)
 if(button?.key!=null)return s.world.carried(button.key)
 if(world&&v.hover>=0){
  const item=inspectable(s,v.hover)
  if(item)return item
  const fixture=siteAt(s.room,v.hover)
  if(fixture&&active(s,v.hover))return {id:s.room+':'+fixture,fixture}
 }
}
function updateAside(modal){
 if(frozen&&!modal)return
 const item=!modal&&!until&&inspected()
 if(!item||item.id!==glance?.id||item.word!==glance?.word){
  if(glance?.shown)$('#speech').textContent=''
  glance=item?{id:item.id,word:item.word,at:t+.85}:null
 }else if(!glance.shown&&t>=glance.at){
  const line=(lagoon?.aside??inspectionAside)(item)
  if(line)$('#speech').textContent=line
  glance.shown=true
 }
}
function frame(ms,paint=true){
 const dt=previous?Math.min(.1,(ms-previous)/1000):0;previous=ms; t=ms/1000
 if(lagoon){
  lagoon.frame(t,dt,paint,speech?.actors?.[page]?.id??speech?.id,page)
  if(!frozen&&until&&t>until)say('')
  updateAside($('dialog[open]')||speech)
  requestAnimationFrame(frame)
  return
 }
 if(v.voyage&&t-v.voyage.time>=2.1)v.voyage=null
 const modal=$('dialog[open]')
 if(!modal){
  const playing=!!s.record
  session.tick(dt)
  if(playing!==!!s.record)updatePointer()
  v.focus=session.focus
  if(!frozen&&until&&t>until){v.talk=null;say('')}

 }
 updateAside(modal||speech)
 if(speech)session.updateProcesses(dt)
 if(paint&&speech&&$('#portrait')){
  drawPortrait(pixelGrid($('#portrait')),s,speech.actors?.[page]?.id??speech.id,t,v.pendingExchange)
 }
 if(film){
  if(!document.hidden&&film.tick(dt))showBeat(paint)
  else if(paint)drawSequence()
 }
 if(v.clippings.length)v.clippings=v.clippings.filter(p=>t-p.start<.43)
 v.swing=session.swingPose
 if(session.face)v.face=session.face
 if(paint&&!film)draw(ctx,s,t,v)
 requestAnimationFrame(frame)
}
for(const type of ['pointerdown','keydown'])document.addEventListener?.(type,e=>{if(!e.repeat)v.voyage=null},true)
function enterVenice(saved){
 releaseControls()
 hush()
 say('')
 lagoon=openVenice(saved,playAudio,say,cancelDrag)
}
function launch(run){
 if(run?.venice)return enterVenice(run.saved)
 updateTitle(run?.name==='wedding'?{}:s)
 navigate()
 if(!run)showTitle()
 else if(s.departed)playSequence(departure())
 else if(inRailway(s.room))say(storyGoal(s))
 else if(run.name==='wedding')playSequence(new Wedding(s.ending,true))
}
function replaceRun(run){
 cancelDrag()
 if(wedding.open)wedding.close()
 film=null
 say('')
 session=new TownSession(run?.state,renderEvent)
 s=session.state
 book=journal(run?.name?null:undefined)
 ending=s.ending
 room=undefined
 v.face='up'
 weddingSound('reset')
 if(globalThis.history?.replaceState)history.replaceState(null,'',runPath())
 launch(run)
}
const passwords=passwordPanel({
 save(){
  releaseControls()
  if(lagoon)return lagoon.password()
  session.stop()
  return encodePassword(s)
 },
 load(code){
  const run=restore(code)
  if(!run)return false
  if(lagoon){
   history.replaceState(null,'',runPath()+'#password='+encodeURIComponent(code))
   location.reload()
   return true
  }
  replaceRun(run)
  return true
 }
})
globalThis.addEventListener?.('hashchange',()=>{
 if(passwordFromLink(location.hash)!==null)location.reload()
})
launch(initial)
if(linked!==null&&!initial)passwords.invalid()
requestAnimationFrame(frame)
