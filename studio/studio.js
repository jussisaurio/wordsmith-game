import {midi} from './midi.js'
import {voices,validateScore} from '../score.js'
import {history,noteAt,changeNote,keyName} from './notes.js'
import {pianoRoll,ink} from './roll.js'
import {transport} from './transport.js'
import {wave} from './wave.js'

const $=id=>document.getElementById(id)
let session,index=0,note=-1,solo=-1,muted=new Set(),file='village',saved,request=0
const score=()=>session.score
const track=()=>score().tracks[index]
const selected=()=>track().notes[note]
function report(message,error=false){
 $('status').textContent=message
 $('status').classList.toggle('error',error)
}
const player=transport(update,report)
const roll=pianoRoll($('roll'),$('cursor'),choose,t=>player.seek(t))
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')

function update(){
 $('play').disabled=!player.pcm
 $('play').textContent=player.playing?'Pause':'Play'
 $('midi').disabled=!session
 $('wav').disabled=!player.pcm
 $('length').textContent=time(player.duration)
 $('source').disabled=file!=='village'||!player.hasOriginal||!player.pcm
 $('source').setAttribute('aria-pressed',String(player.original))
 $('mix').setAttribute('aria-pressed',String(!player.original))
 $('seek').max=player.duration
 tick()
}
function tick(){
 const t=player.position()
 $('time').textContent=time(t)
 $('seek').value=t
 roll.tick(t,player.playing&&$('follow').checked)
}
function animate(){
 if(player.playing)tick()
 requestAnimationFrame(animate)
}
animate()
function currentMix(){
 const tracks=score().tracks.map((t,i)=>({...t,gain:(solo>=0?i!==solo:muted.has(i))?0:t.gain}))
 return {...score(),tracks}
}
function render(reset=false){
 player.render(currentMix(),reset)
}
function selection(focus=false,reset=false){
 roll.show(score(),index,note,focus,reset)
 $('pitch').textContent=selected()?keyName(track().voice,selected()[1]):'—'
 for(const el of $('edit').querySelectorAll('input,button'))el.disabled=!selected()
 $('duration').value=selected()?.[2]??''
 $('velocity').value=selected()?.[3]??''
 for(const [i,row] of [...$('tracks').children].entries())row.classList.toggle('active',i===index)
 tick()
}
function choose(step,midi){
 const i=noteAt(track().notes,step)
 if(i>=0){
  note=i
  selection()
  return
 }
 put([step,midi,1,86],-1)
}
function refresh(focus=false,reset=false){
 $('tempo').value=Number(score().bpm.toFixed(3))
 $('meter').textContent=score().meter+'/4 · '+score().bars+' bars'
 $('undo').disabled=!session.canUndo
 $('redo').disabled=!session.canRedo
 tracks()
 selection(focus,reset)
 render(reset)
}
function commit(next){
 try{
  session.commit(next)
  refresh()
 }catch(e){$('tempo').value=Number(score().bpm.toFixed(3));report(e.message,true)}
}
function put(replacement,at=note){
 try{
  const next=changeNote(score(),index,at,replacement)
  note=replacement?next.tracks[index].notes.indexOf(replacement):-1
  commit(next)
 }catch(e){selection();report(e.message,true)}
}
function adjust(i,n){
 if(!selected())return
 const replacement=selected().slice()
 replacement[i]+=n
 put(replacement)
}
function setTrack(i,changes){
 const next=score().tracks.slice()
 next[i]={...next[i],...changes}
 commit({...score(),tracks:next})
}
function tracks(){
 $('tracks').replaceChildren()
 score().tracks.forEach((t,i)=>{
  const div=document.createElement('div')
  div.className='track'
  div.style.setProperty('--ink',ink[i%ink.length])
  div.innerHTML='<div class="row"><i class="tag"></i><select></select><button title="Mute">M</button><button title="Solo">S</button></div><div class="row"><input type="range" min="0" max="2" step=".01"><output></output></div>'
  const select=div.querySelector('select')
  select.setAttribute('aria-label','Track '+(i+1)+' instrument')
  for(const name of voices)select.add(new Option(name,name))
  select.value=t.voice
  select.onchange=()=>setTrack(i,{voice:select.value})
  const [mute,s]=div.querySelectorAll('button')
  mute.setAttribute('aria-pressed',String(muted.has(i)))
  s.setAttribute('aria-pressed',String(solo===i))
  mute.onclick=()=>{
   if(muted.has(i))muted.delete(i)
   else muted.add(i)
   solo=-1
   refresh()
  }
  s.onclick=()=>{solo=solo===i?-1:i;refresh()}
  const gain=div.querySelector('input')
  gain.setAttribute('aria-label','Track '+(i+1)+' gain')
  gain.value=t.gain
  gain.oninput=()=>{div.querySelector('output').textContent=Math.round(gain.value*100)+'%'}
  gain.oninput()
  gain.onchange=()=>setTrack(i,{gain:Number(gain.value)})
  div.onpointerdown=e=>{
   if(e.target.closest('button')||index===i)return
   index=i;note=-1
   selection(true)
  }
  $('tracks').append(div)
 })
}
function dirty(){return session&&JSON.stringify(score())!==saved}
function load(data,id){
 const next=history(data)
 if(dirty()&&!confirm('Discard unsaved score edits?')){
  $('song').value=file
  return
 }
 session=next
 file=id
 saved=JSON.stringify(score())
 index=Math.min(2,score().tracks.length-1)
 note=solo=-1
 muted.clear()
 $('song').querySelector('[value="import"]')?.remove()
 if(file==='import')$('song').add(new Option(score().title,'import'))
 $('song').value=file
 refresh(true,true)
}
async function openSong(id){
 const token=++request
 try{
  const response=await fetch('./'+id+'.json')
  if(!response.ok)throw Error('Missing arrangement')
  const data=await response.json()
  if(token!==request)return
  load(data,id)
  if(file==='village')await player.loadReference('../music/peaceful-village.mp3')
 }catch(e){$('song').value=file;report(e.message,true)}
}
function download(name,contents,type){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([contents],{type}))
 link.download=name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$('song').onchange=e=>openSong(e.target.value)
$('open').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const input=e.target.files[0]
 if(!input)return
 const token=++request
 try{
  const data=JSON.parse(await input.text())
  if(request===token)load(data,'import')
 }catch(error){report(error.message,true)}
 e.target.value=''
}
$('save').onclick=()=>{
 saved=JSON.stringify(validateScore(score()))
 download(score().title+'.json',saved+'\n','application/json')
}
$('midi').onclick=()=>download(score().title+'.mid',midi(currentMix()),'audio/midi')
$('wav').onclick=()=>download(score().title+'.wav',wave(player.pcm),'audio/wav')
$('mix').onclick=()=>player.switchTo(false)
$('source').onclick=()=>player.switchTo(true)
$('play').onclick=()=>player.playing?player.pause():player.play()
$('start').onclick=()=>player.seek(0)
$('seek').oninput=e=>player.seek(Number(e.target.value))
$('prev').onclick=()=>{if(player.playing)$('follow').checked=false;roll.scroll(-1);tick()}
$('next').onclick=()=>{if(player.playing)$('follow').checked=false;roll.scroll(1);tick()}
$('up').onclick=()=>roll.vertical(6)
$('down').onclick=()=>roll.vertical(-6)
$('undo').onclick=()=>{session.undo();note=-1;refresh()}
$('redo').onclick=()=>{session.redo();note=-1;refresh()}
$('delete').onclick=()=>put(null)
$('flat').onclick=()=>adjust(1,-1)
$('sharp').onclick=()=>adjust(1,1)
$('duration').onchange=e=>adjust(2,Number(e.target.value)-selected()[2])
$('velocity').onchange=e=>adjust(3,Number(e.target.value)-selected()[3])
$('tempo').onchange=e=>{
 if(!e.target.checkValidity()||!e.target.value){e.target.value=score().bpm;return}
 const bpm=Number(e.target.value)
 const next={...score(),bpm}
 if(next.tempo)next.tempo=next.tempo.map(([s,b])=>[s,b*bpm/score().bpm])
 commit(next)
}
window.addEventListener('keydown',e=>{
 if(!session||e.target.matches('input,select')||e.altKey)return
 if(e.metaKey||e.ctrlKey){
  if(e.key.toLowerCase()==='z'){
   e.preventDefault()
   $(e.shiftKey?'redo':'undo').click()
  }
  return
 }
 if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();if(!e.repeat)$('play').click();return}
 if(!selected())return
 const direction={ArrowUp:[1,1],ArrowDown:[1,-1],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key]
 if(direction){e.preventDefault();adjust(...direction)}
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();put(null)}
})
window.addEventListener('beforeunload',event=>{
 if(dirty()){event.preventDefault();event.returnValue=true}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause()})
openSong('ferry')
