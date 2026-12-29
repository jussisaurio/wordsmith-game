import {record} from './capture.js'
import {starts,time,filtered,limit,validate} from './trace.js'

const el=id=>document.getElementById(id)
const game=el('game')
let session,data,index=0,timer,dirty=false
function show(name,title='Wordsmith'){
 for(const page of ['setup','live','review'])el(page).hidden=name!==page
 el('state').textContent=title
 el('export').hidden=el('new').hidden=name!=='review'
}
for(const [id,title] of Object.entries(starts))el('start').add(new Option(title,id))
async function openRecording(load,title){
 const buttons=['run','import','example'].map(el)
 for(const button of buttons)button.disabled=true
 el('issue').textContent='Loading…'
 try{
  review(await load(),title)
  el('issue').textContent=''
 }catch(error){el('issue').textContent='Cannot open recording. '+error.message}
 finally{for(const button of buttons)button.disabled=false}
}
function start(){
 const id=el('start').value
 show('live','Recording · '+starts[id])
 el('stop').disabled=el('mark').disabled=true
 el('counter').textContent='Starting…'
 game.onload=()=>{
  if(session){
   // A reset or password load starts a different run. Preserve the first.
   finish('Recording ended at reload',false)
   return
  }
  session=record(game.contentDocument,id,(f,n)=>{
   el('counter').textContent=time(f.ms)+' · '+n+' frames'
  },()=>finish('Recording limit reached'))
  dirty=true
  el('stop').disabled=el('mark').disabled=false
  game.contentWindow.focus()
 }
 game.src=id==='title'?'../?venice=1':'../?state='+id+'&venice=1'
}
function finish(message,capture=true){
 const current=session
 if(!current)return
 session=null
 current.stop(capture)
 game.onload=null
 game.src='about:blank'
 if(!current.data.frames.length){
  dirty=false
  show('setup')
  el('issue').textContent='No game frames captured.'
  return
 }
 review(current.data,message)
}
function review(trace,message){
 data=validate(trace)
 el('search').value=''
 el('marks').checked=false
 el('seek').max=data.frames.length-1
 show('review',message??starts[data.start])
 index=0
 list()
 select(0)
}
function pause(){
 clearTimeout(timer)
 timer=null
 el('play').textContent='Play'
}
function select(n,scroll=false){
 const f=data.frames[n]
 if(!f)return
 el('list').querySelector('[aria-current=true]')?.removeAttribute('aria-current')
 index=n
 const row=el('frame-'+index)
 row?.setAttribute('aria-current','true')
 if(scroll&&row)el('list').scrollTop=row.offsetTop-el('list').offsetTop-el('list').clientHeight/2
 el('prev').disabled=index===0
 el('next').disabled=index+1===data.frames.length
 el('seek').value=index
 el('scene').textContent=f.scene
 el('stamp').textContent=time(f.ms)
 el('device').textContent=f.device
 el('action').textContent=f.action+' '+f.points.map(([x,y])=>'('+x+', '+y+')').join(' → ')
 el('status').textContent=f.status
 el('quote').textContent=[f.speaker,f.line].filter(Boolean).join(' — ')
 el('pack').replaceChildren(...f.pack.map(label=>{
  const word=document.createElement('span')
  word.textContent=label
  if(label.startsWith('* '))word.className='chosen'
  return word
 }))
 el('shot').src=data.images[f.image]
 const marks=el('markers')
 marks.replaceChildren()
 function draw(tag,attrs){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value)
  marks.append(node)
 }
 if(f.points.length===2){
  const [[x1,y1],[x2,y2]]=f.points
  draw('line',{x1,y1,x2,y2,stroke:'#ffe26e','stroke-width':2})
 }
 for(const [cx,cy] of f.points)draw('circle',{cx,cy,r:8,stroke:'#fff178','stroke-width':2,fill:'none'})
}
function list(){
 const visible=filtered(data.frames,el('search').value,el('marks').checked)
 el('results').textContent=visible.length+' of '+data.frames.length+' frames'
 el('list').replaceChildren(...visible.map(i=>{
  const f=data.frames[i],b=document.createElement('button'),at=document.createElement('time')
  at.textContent=time(f.ms)
  b.id='frame-'+i
  if(i===index)b.setAttribute('aria-current','true')
  b.append(at,(f.kind==='mark'?'★ ':'')+(f.kind==='change'&&f.speaker?f.speaker+' · '+f.line.slice(0,40):f.action))
  b.onclick=()=>{pause();select(i)}
  return b
 }))
}
function play(){
 const next=data.frames[index+1]
 if(!next)return pause()
 el('play').textContent='Pause'
 timer=setTimeout(()=>{select(index+1,true);play()},Math.max(120,Math.min(2200,next.ms-data.frames[index].ms)))
}

el('run').onclick=start
el('stop').onclick=()=>finish()
el('mark').onclick=()=>{session.mark();if(session)game.contentWindow.focus()}
el('play').onclick=()=>{
 if(timer)return pause()
 if(index===data.frames.length-1)select(0,true)
 play()
}
el('seek').oninput=e=>{pause();select(+e.target.value,true)}
for(const [id,delta] of [['next',1],['prev',-1]])
 el(id).onclick=()=>{pause();select(index+delta,true)}
el('search').oninput=list
el('marks').onchange=list
el('import').onclick=()=>el('file').click()
el('file').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 e.target.value=''
 await openRecording(async()=>{
  if(file.size>limit)throw Error('Choose a recording smaller than 96 MiB.')
  return JSON.parse(await file.text())
 })
}
el('export').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(validate(data))],{type:'application/json'}))
 link.download='wordsmith-'+data.start+'-'+Date.now()+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 dirty=false
}
el('new').onclick=()=>{
 if(dirty&&!confirm('Discard this recording without exporting it?'))return
 pause()
 dirty=false
 data=null
 el('issue').textContent=''
 el('list').replaceChildren()
 el('shot').removeAttribute('src')
 show('setup')
}
addEventListener('beforeunload',event=>{
 if(dirty){event.preventDefault();event.returnValue=true}
})

const sample='../.local-audit/recordings/ship.json'
fetch(sample,{method:'HEAD'}).then(response=>{el('example').hidden=!response.ok}).catch(()=>{})
el('example').onclick=()=>openRecording(async()=>{
 const response=await fetch(sample)
 if(!response.ok)throw Error('Generate the local route recordings first.')
 return response.json()
},'Sample · Ship arrival')
