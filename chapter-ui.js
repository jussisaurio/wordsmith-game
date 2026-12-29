import {runPath} from './touch-pad.js'
import {pixelGrid} from './pixel-grid.js'
import {sourcePage} from './venice-lines.js'
import {meal} from './feeding.js'
import {rooms,hitPort} from './venice-map.js'
import {discoveries} from './town-journal.js'
import {movementKeys} from './movement-keys.js'
import {worldGestures,travelGuide} from './town-gestures.js'
import {ChapterSession} from './chapter-session.js'
import {drawRack,drawChoices,showJournal,showReminder} from './inventory-view.js'
import {center} from './town-geometry.js'
import {recoil} from './rejection.js'
const $=q=>document.querySelector(q)
export function openChapter(chapter,saved,playAudio,say,cancel){
 const {Engine,draw,portrait,title}=chapter
 let actors=[]
 const s=saved??new Engine()
 const held=movementKeys()
 const session=new ChapterSession(s,show)
 const canvas=$('#world'),ctx=pixelGrid(canvas),modal=$('#wedding'),screen=pixelGrid($('#film'))
 const tip=$('#pointer'),guide=$('#guide'),rack=$('#rack')
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 let t=0,rebuff,film,hover=-1,motion,drag
 const book=discoveries('wordsmith.venice.v1')
 $('#gameTitle').textContent='Wordsmith'
 document.title='Wordsmith · Venice'
 $('#words').hidden=false
 $('#getCode').hidden=!chapter.encode
 $('#swing').hidden=$('#size').hidden=true
 $('#undo').hidden=false
 $('#undo').onclick=()=>{if(!busy())session.action('undo')}
 $('#confirm').onclose=()=>{if($('#confirm').returnValue==='restart')location.href=runPath(location,{state:'venice'})}
 $('#words').onclick=()=>{
  if(busy())return
  releaseControls()
  showJournal('Venice',{words:book.read()},(c,word)=>chapter.word(c,word,0))
 }
 $('#goal').onclick=()=>{
  if(busy())return
  releaseControls()
  showReminder(s.reminder)
 }
 if(saved)chapter.score?.('lagoon')
 function sequence(scene,backdrop,gear,cast){
  releaseControls()
  hover=-1
  const end=scene==='end',duration=chapter.durations[scene]
  film={scene,duration,elapsed:0,state:{...s.v,gear,...cast}}
  chapter.score?.(scene,film)
  modal.setAttribute('data-title','false')
  modal.setAttribute('data-card',String(end))
  modal.setAttribute('aria-label',end?'End of this playtest':scene)
  $('#titlePassword').hidden=true
  $('#cut').hidden=true
  $('#cast').textContent=''
  $('#vows').textContent=end?'End of this playtest':''
  $('#advance').textContent=end?'Keep exploring':'Skip'
  if(end)chapter.film(screen,backdrop,chapter.durations[backdrop])
  else chapter.film(screen,scene,0,film.state)
  if(!modal.open)modal.showModal()
 }
 function dismiss(){
  if(film?.scene==='end')s.keepExploring()
  if(film?.scene==='wreck')chapter.score?.('lagoon')
  film=null;modal.close();hud()
 }
 $('#advance').onclick=$('#film').onclick=dismiss
 $('#cut').onclick=dismiss
 modal.oncancel=e=>{e.preventDefault();dismiss()}
 const busy=()=>!!motion?.after||!!motion?.exchange||!!$('dialog[open]')
 let encounterDialogue,revealAt,inspection
 function show(result){
  if(!result)return
  playAudio(result)
  if(result.type==='sound')return
  rebuff=null
  if(result.ok===false){
   if(result.n!=null)rebuff={n:result.n,time:t}
   else recoil(rack,reduced)
  }
  if(result.speech||result.dialogue||result.effect==='travel'||result.effect==='unload')releaseControls()
  if(result.effect==='travel'||result.effect==='unload'){hover=-1;motion=null}
  if(result.revealAt!=null)revealAt=result.revealAt
  if(!reduced&&result.outcome){
   // Keep the result out of the rack until the finish.
   motion={start:t,duration:3.8,after:result.dialogue}
   return
  }
  if(!reduced&&result.exchange){
   releaseControls()
   hover=-1
   motion={start:t,duration:meal.end,exchange:result.exchange}
   say('')
   hud()
   return
  }
  if(!reduced&&(result.strain||result.lifter||result.refit||result.drift))
   motion={...result,start:t,duration:result.lifter||result.drift ? .95 : .65}
  if(!result.speech&&!result.dialogue?.length&&!result.film&&!result.scene&&!result.end)
   say(result.text??'',result.text?.length>16?3:1.1)
  if(revealAt==null)hud()
  if(result.speech)say(result.speech)
  if(result.dialogue?.length){
   inspection=result.inspection
   encounterDialogue=result.dialogue
   actors=result.dialogue.map(([id])=>s.speaker(id))
   say({...actors[0],actors,lines:result.dialogue.map(([,line])=>line)})
  }
  if(result.end)sequence('end',result.backdrop)
  else if(result.film||result.scene)sequence(result.film??result.scene,null,result.gear,result.cast)
 }
 function hud(){
  book.record([...s.world.collectedWords,...s.world.createdWords])
  canvas.setAttribute('aria-label',rooms[s.room].name)
  $('#undo').disabled=!s.history.length
  const paint=(c,word)=>chapter.word(c,word,0,s.v)
  const hidden=motion?.exchange?.to
  drawRack(rack,hidden?s.inventory.filter(i=>i.word!==hidden):s.inventory,{paint,title,
   select:id=>{if(!busy())session.select(id)},
   separate:id=>{if(!busy())session.separate(id)}
  })
  const choices=$('#choices')
  choices.replaceChildren()
  if(s.outcomes?.length){
   choices.className=''
   drawChoices(choices,s.outcomes,paint,key=>{if(!busy())show(s.resolve(key))})
  }
  pointer()
 }
 function pointer(){
  const target=s.label(hover)
  tip.style.visibility=target&&!s.record&&!motion?.exchange?'visible':'hidden'
  tip.textContent=target
  const [x,y]=s.flags?.boarded?[240,76]:center(hover)
  tip.style.left=Math.max(9,Math.min(91,x/4.8))+'%'
  tip.style.top=Math.max(24,y-25)/3.2+'%'
  canvas.style.cursor=drag?'grabbing':session.pickup(hover)?'grab':target?'pointer':'default'
  const input=drag||s.chosen?.word
  guide.textContent=s.flags?.boarded?
   (s.flags.loaded?'Tap outside to reverse out':'Tap the pier to step off'):
   input&&!s.canPlace(input)?'Combine with another word':drag?'Release on another word or in the world':
   s.chosen?'Tap a target to use or place · Tap the word again to cancel':
   travelGuide(s.hand.length)??(s.hand.length?'Drag to combine or place · Hold a compound to split it':'Tap to walk, take or interact')
 }
 function cell(e){
  const r=canvas.getBoundingClientRect()
  const x=(e.clientX-r.left)*480/r.width,y=(e.clientY-r.top)*320/r.height
  return hitPort(s.room,x,y,n=>s.tile(n),s.v)
 }
 function aim(n,how,key){
  if(busy())return
  held.clear()
  session.target(n,how,key)
 }
 cancel.rebind({...worldGestures(session),canvas,cell,enabled:()=>!busy(),aim,
  preview:(word,n)=>{drag=word;hover=n;pointer()}
 })
 canvas.onpointermove=canvas.onpointerdown=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return
  hover=cell(e);pointer()
 }
 canvas.onpointerleave=()=>{hover=-1;pointer()}
 canvas.onclick=e=>aim(cell(e))
 canvas.oncontextmenu=e=>{e.preventDefault();aim(cell(e),'hold')}
 function keydown(e){
  if(busy()||e.repeat)return
  const k=e.key.toLowerCase()
  if(held.press(e,session))return
  if(k==='x')session.separate()
  else if(k==='e'){
   const n=session.nearby()
   if(n!==undefined)aim(n,e.shiftKey?'hold':'')
  }
  else if(k==='z')session.action('undo')
  else if(k==='escape'){cancel();session.action('done')}
  else if(k==='c'||k==='m')$('#words').click()
 }
 const keyup=e=>held.release(e,session)
 function releaseControls(){held.clear();session.stop();cancel()}
 function frame(now,dt,paint,speaker,page){
  t=now
  if(film){
   if(!film.duration||document.hidden)return
   film.elapsed+=dt
   if(film.elapsed>=film.duration){dismiss();return}
   if(paint)chapter.film(screen,film.scene,film.elapsed,film.state)
   return
  }
  if(motion?.exchange&&t-motion.start>=motion.duration){
   const word=motion.exchange.to
   motion=null
   show({ok:true,text:word})
  }
  if(motion?.after&&t-motion.start>=motion.duration){
   const dialogue=motion.after
   motion=null
   show({ok:true,dialogue})
  }
  // The transaction already happened. Reveal the inventory change on
  // its handover line, or immediately after a skipped conversation.
  if(revealAt!=null&&!motion?.after&&(!$('#conversation').open||page>=revealAt)){
   revealAt=undefined
   hud()
  }
  if(!busy()){
   const encounter=s.nextScene()
   if(encounter)show(encounter)
   const playing=!!s.record
   if(!encounter)session.tick(dt)
   if(playing!==!!s.record)pointer()
  }
  if(!paint)return
  // A queued scene can open during this tick, after the parent read its speaker.
  if(!speaker&&$('#conversation').open&&encounterDialogue){
   page=0
   speaker=encounterDialogue[0][0]
  }
  if(paint&&speaker){
   const c=pixelGrid($('#portrait'))
   c.fillStyle='#284452';c.fillRect(0,0,32,32)
   const actor=actors[page]
   if(actor?.id===speaker&&actor.word)chapter.actor(c,actor.word,reduced?0:now,true)
   else portrait(c,speaker,reduced?0:now,true)
  }
  const [x,y]=session.position
  const fraction=motion?(t-motion.start)/motion.duration:0
  if(fraction>=1)motion=null
  draw(ctx,s,reduced?0:t,{inspection:speaker?inspection:null,dialogue:speaker?encounterDialogue:null,page:sourcePage(encounterDialogue,page),hover,x,y,speaker,face:session.face,moving:session.moving,
   race:motion?.after?fraction:null,upcoming:motion?.after,refit:motion?.refit,
   exchange:motion?.exchange,drift:motion?.drift,strain:motion?.strain,lifter:motion?.lifter,reduced,fraction,rebuff,now:t})
 }
 hud()
 if(!saved)show(s.intro())
 else if(s.flags?.confirmed)sequence('end','ending')
 function inspect(key,world){
  if(busy()||film||drag||held.active||session.pending||session.path||s.flags.boarded)return
  return s.chosen??(key!=null?s.world.held(key):world&&hover>=0?s.inspectable(hover):undefined)
 }
 return {frame,keydown,keyup,releaseControls,inspect,aside:chapter.aside,password:()=>chapter.encode(s)}
}
