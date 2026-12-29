import {inspectLayout,packGrowth,captionGrowth,reachWords} from './measure.js'

const {asides}=await fetch('../dialogue.json').then(r=>r.json())
const lines=Object.values(asides).flatMap(group=>Object.entries(group).map(([k,line])=>
 [k,line.replace('{item}','this mercury thermometer')]))

const el=selector=>document.querySelector(selector)
const screens=[[320,568],[360,640],[390,844],[430,932],[568,320],[667,375],[844,390],[932,430],[768,1024],[1024,768],[1180,800],[1280,720],[1366,768],[1440,900],[1512,982],[1920,1080],[1280,822],[1024,650],[834,550]]
const frame=el('iframe'),run=el('#run'),status=el('#summary'),download=el('#export')
const rows=[]
const rect=node=>{
 const {left,top,width,height}=node.getBoundingClientRect()
 return {left,top,width,height}
}
async function saves(){
 const list=[]
 for(const name of ['village0','ship','hand']){
  const res=await fetch('../.local-audit/routes/'+name+'.json')
  if(!res.ok)throw Error('Generate the local route data with npm run review:routes.')
  const {steps,lagoon}=await res.json()
  const first=name==='ship'?steps.findIndex(s=>s.room==='station'):0
  if(first<0)throw Error('Missing station arrival')
  const available=steps.slice(first).filter(s=>s.code)
  if(name==='village0')list.push({label:'Start',step:available[0],lagoon})
  const weight=s=>s.pack.join(' ').length
  const step=available.reduce((a,b)=>weight(b)>weight(a)?b:a)
  list.push({label:name+' #'+(steps.indexOf(step)+1),step,lagoon})
 }
 return list
}
async function preview({step,lagoon},[w,h]){
 el('#scroll').hidden=false
 frame.width=w
 frame.height=h
 // Different fragments of the same URL can trigger an in-game reload.
 // Always start a new document and wait for its own fonts and layout.
 await new Promise(resolve=>{frame.onload=resolve;frame.src='about:blank'})
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Game did not load')),15000)
  frame.onload=()=>{clearTimeout(timer);resolve()}
  frame.src='../'+(lagoon?'?venice=1':'')+'#password='+encodeURIComponent(step.code)
 })
 frame.onload=null
 // Module loading may outlive iframe.onload. Measure the live game, not
 // its empty HTML shell, and wait for the pixel grid to be installed.
 const until=performance.now()+15000
 while(!frame.contentDocument.querySelector('#world').style.transform){
  if(performance.now()>until)throw Error('Game did not initialize')
  await new Promise(resolve=>requestAnimationFrame(resolve))
 }
 await frame.contentDocument.fonts.ready
 for(let i=0;i<3;i++)await new Promise(resolve=>requestAnimationFrame(resolve))
}
function measure(expected){
 const doc=frame.contentDocument,root=doc.documentElement
 const canvas=doc.getElementById('world'),board=rect(canvas)
 const pack=doc.querySelector('.inventory')
 const misses=[]
 for(const x of [0,7,14])for(const y of [0,4,9]){
  const target=doc.elementFromPoint(board.left+board.width*(x+.5)/15,board.top+board.height*(y+.5)/10)
  if(target!==canvas)misses.push(x+'/'+y)
 }
 return {width:root.clientWidth,height:root.clientHeight,dpr:frame.contentWindow.devicePixelRatio,
  pageHeight:root.scrollHeight,pageWidth:root.scrollWidth,words:doc.querySelectorAll('#rack button').length,
  expected,board,misses,unreachable:reachWords(doc),spill:Math.max(pack.scrollWidth-pack.clientWidth,
   doc.getElementById('rack').scrollWidth-doc.getElementById('rack').clientWidth),growth:packGrowth(doc),captions:captionGrowth(doc,lines)}
}
function display(save,screen,row){
 const tr=el('tbody').insertRow(),button=document.createElement('button')
 button.textContent=screen.join(' × ')
 button.onclick=async()=>{
  if(run.disabled)return
  run.disabled=true
  try{
   await preview(save,screen)
   status.textContent=save.label+' · '+button.textContent+' · '+save.step.scene
   el('#scroll').scrollIntoView()
  }catch(error){status.textContent=error.message}
  finally{run.disabled=false}
 }
 tr.insertCell().append(button)
 for(const value of [save.label,row.words,Math.round(row.board.width)+' × '+Math.round(row.board.height),row.pageHeight,row.growth.steps,row.issues.join(' · ')||'—'])
  tr.insertCell().textContent=value
}
run.onclick=async()=>{
 run.disabled=download.disabled=true
 rows.length=0
 el('tbody').replaceChildren()
 try{
  const samples=await saves()
  const origins=new Map()
  for(const sample of samples){
   for(const size of screens){
    status.textContent='Checking '+sample.label+' · '+size.join(' × ')
    await preview(sample,size)
    const row=measure(sample.step.pack.length)
    row.issues=inspectLayout(row,origins.get(size))
    if(!origins.has(size))origins.set(size,row.board)
    rows.push({save:sample.label,...row})
   }
  }
  el('#scroll').hidden=true
  frame.src='about:blank'
  rows.forEach((row,i)=>display(samples[Math.floor(i/screens.length)],screens[i%screens.length],row))
  status.textContent=rows.length+' checks · '+rows.filter(row=>row.issues.length).length+' with findings'
  download.disabled=false
 }catch(error){status.textContent=error.message}
 finally{run.disabled=false}
}
download.onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}))
 link.download='wordsmith-layout.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
el('#state').textContent=devicePixelRatio+'× · '+(matchMedia('(pointer:coarse)').matches?'coarse':'fine')+' pointer'
