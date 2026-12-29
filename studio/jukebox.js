import {transport} from './transport.js'
import {scoreSeconds,stepAt,voices} from '../score.js'
import {playNote} from '../instruments.js'
import {synthBuffer} from '../synth.js'
import {keyName} from './notes.js'
import {midi} from './midi.js'
import {wave} from './wave.js'
import breakwater from './breakwater.json' with {type:'json'}
import negative from './negative.json' with {type:'json'}
import village from './village.json' with {type:'json'}
import ferry from './ferry.json' with {type:'json'}
import station from './station.json' with {type:'json'}
import canal from './canal.json' with {type:'json'}

// Fixed trims from the full stereo renders. Soloing a lane must not
// automatically boost it, and comparisons must keep the playhead.
const album=[
 [breakwater,'Square & saw',9.8],
 [negative,'FM swing',12.5],
 [village,'Transcription',14.3],
 [ferry,'Wood & wind',16],
 [station,'Night train',16],
 [canal,'Lagoon waltz',13.7]
]
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const number=i=>String(i+1).padStart(2,'0')
const pads='asdfghjkl;'
const notes=[60,62,63,65,67,69,70,72,74,75]
const drums=[36,38,42,46,39,37,43,47,51,49]
const colors=['#ffc064','#80ded2','#f99298','#a7b3ff','#e9d39f','#eda5ef','#6dc8f7','#cae281']
export function jukebox(recording){
 document.title='Sound Room · Wordsmith'
 const root=document.body.attachShadow({mode:'open'})
 root.innerHTML=`<link rel="stylesheet" href="${new URL('./jukebox.css',import.meta.url)}"><main>
 <header><a href="./">Wordsmith</a><span>Sound Room</span><i>STEREO</i></header>
 <section class="deck">
 <div class="top"><div><small id="meta"></small><h1 id="title"></h1></div><b id="num"></b></div>
 <canvas width="336" height="70" aria-hidden="true"></canvas>
 <div class="seek"><output id="now">0:00</output><input id="seek" aria-label="Seek" type="range" min="0" max="1" value="0" step="any"><output id="end"></output></div>
 <div class="controls"><button id="prev" aria-label="Previous track">◀◀</button><button id="play">Play</button><button id="next" aria-label="Next track">▶▶</button>
 <button id="ref" hidden>Compare MP3</button><span id="report" role="status"></span></div>
 </section>
 <div class="bottom"><section><small>Tracklist</small><nav></nav></section>
 <section><small>Solo a sound</small><div class="voices"></div>
 <div class="exports"><small>Save mix</small><button id="wav">WAV</button><button id="mid">MIDI</button></div></section></div>
 <section class="patch"><div><small>Play the instruments</small><select aria-label="Instrument"></select></div><div class="keys"></div></section>
 </main>`
 const $=s=>root.querySelector(s)
 let index=0,score,solo=null,gain,groups,loading=false
 const player=transport(update,report,{album:true,level:()=>gain,referenceLevel:10**(-4/20)})
 const canvas=$('canvas'),c=canvas.getContext('2d')
 function report(msg,error=false){
  $('#report').textContent=error?msg:msg.startsWith('Rendering')?'Rendering…':''
  $('#report').classList.toggle('error',error)
 }
 function update(){
  $('#play').textContent=player.playing||player.pending?'Pause':'Play'
  $('#ref').textContent=loading?'Loading…':player.original?'Hear synth':'Hear MP3'
  $('#ref').disabled=loading||!player.pcm
  $('#wav').disabled=$('#mid').disabled=!player.pcm||player.original
  for(const btn of $('.voices').children){
   btn.disabled=player.original
   btn.setAttribute('aria-pressed',String((btn.dataset.voice||null)===solo))
  }
  draw()
 }
 function mix(){
  return {...score,tracks:score.tracks.map(t=>!solo||t.voice===solo?t:{...t,gain:0})}
 }
 function choose(i){
  const keep=player.playing||player.pending
  index=(i+album.length)%album.length
  score=album[index][0]
  gain=10**(album[index][2]/20)
  groups=[...new Set(score.tracks.map(t=>t.voice))]
  solo=null
  $('#meta').textContent=album[index][1]+' · '+Math.round(score.bpm)+' BPM · '+score.meter+'/4'
  $('#title').textContent=score.title
  $('#num').textContent=number(index)
  $('#seek').max=scoreSeconds(score)
  $('#end').textContent=time(scoreSeconds(score))
  $('#ref').hidden=score!==village||!recording
  for(const [j,btn] of [...$('nav').children].entries())btn.setAttribute('aria-pressed',String(index===j))
  $('.voices').replaceChildren()
  for(const [j,name] of [null,...groups].entries()){
   const btn=document.createElement('button')
   btn.textContent=name??'All'
   btn.dataset.voice=name??''
   if(name)btn.style.setProperty('--ink',colors[(j-1)%colors.length])
   btn.onclick=()=>{
    solo=solo===name?null:name
    if(solo){$('select').value=solo;keyboard()}
    player.render(solo?mix():score)
   }
   $('.voices').append(btn)
  }
  player.render(score,true)
  if(keep)player.play()
 }
 for(const [i,[song]] of album.entries()){
  const button=document.createElement('button')
  button.innerHTML='<span>'+number(i)+'</span>'+song.title+'<time>'+time(scoreSeconds(song))+'</time>'
  button.onclick=()=>choose(i)
  $('nav').append(button)
 }
 $('#play').onclick=()=>player.playing||player.pending?player.pause():player.play()
 $('#next').onclick=()=>choose(index+1)
 $('#prev').onclick=()=>choose(index-1)
 $('#seek').oninput=e=>player.seek(+e.target.value)
 $('#ref').onclick=async()=>{
  player.unlock()
  loading=true;update()
  try{
   await player.loadReference(recording)
   if(score===village&&player.pcm)player.switchTo(!player.original)
  }catch(e){report(e.message,true)}
  finally{loading=false;update()}
 }
 function save(file,bytes,type){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([bytes],{type}))
  a.download=score.title+(solo?' - '+solo:'')+'.'+file
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 $('#wav').onclick=()=>save('wav',wave(player.pcm.map(x=>x*gain)),'audio/wav')
 $('#mid').onclick=()=>save('mid',midi(mix()),'audio/midi')
 function draw(){
  const pos=player.position(),step=stepAt(score,pos),zoom=49/score.division
  $('#now').textContent=time(pos)
  $('#seek').value=pos
  c.fillStyle='#101327';c.fillRect(0,0,336,70)
  const total=score.bars*score.meter*score.division
  for(let i=Math.floor(step/score.division)-2;i<step/score.division+6;i++){
   c.fillStyle=i%score.meter?'#1e2540':'#303251'
   c.fillRect(82+Math.round((i*score.division-step)*zoom),0,1,70)
  }
  for(const t of score.tracks){
   if(solo&&t.voice!==solo&&!player.original)continue
   c.fillStyle=colors[groups.indexOf(t.voice)%colors.length]
   for(const [at,p,len,v] of t.notes){
    let delta=at-step
    if(delta+len< -2*score.division)delta+=total
    if(delta>6*score.division)delta-=total
    if(delta+len< -2*score.division||delta>6*score.division)continue
    c.globalAlpha=delta<=0&&delta+len>0?1:.32+v/310
    c.fillRect(82+Math.round(delta*zoom),92-p,Math.max(1,Math.round(len*zoom)-1),t.voice==='kit'?1:2)
   }
  }
  c.globalAlpha=1;c.fillStyle='#fff4d4';c.fillRect(82,0,1,70)
 }
 const select=$('select')
 for(const voice of voices)select.add(new Option(voice==='kit'?'Drum kit':voice,voice))
 select.value='square'
 function keyboard(){
  const patch=select.value
  $('.keys').replaceChildren()
  const shift=['wire','sub','bass'].includes(patch)?-24:0
  for(const [i,key] of (patch==='kit'?drums:notes).entries()){
   const btn=document.createElement('button')
   const pitch=key+shift
   const label=keyName(patch,pitch)
   btn.innerHTML='<b>'+pads[i].toUpperCase()+'</b>'+(patch==='kit'?label.split(' ')[0]:label)
   btn.onclick=()=>{
    const ctx=player.unlock(),src=ctx.createBufferSource(),amp=ctx.createGain()
    src.buffer=synthBuffer(ctx,2,rack=>playNote(rack,patch,0,pitch,.57,97))
    amp.gain.value=player.playing?1.2:2
    src.connect(amp).connect(ctx.destination);src.start()
    btn.animate([{background:'#f7b76b',color:'#101327'},{background:'#29304c'}],180)
   }
   $('.keys').append(btn)
  }
 }
 select.onchange=keyboard
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||root.activeElement===select)return
  const i=pads.indexOf(e.key.toLowerCase())
  if(i>=0)$('.keys').children[i].click()
 })
 keyboard()
 choose(0)
 function frame(){
  if(player.playing)draw()
  requestAnimationFrame(frame)
 }
 frame()
}
