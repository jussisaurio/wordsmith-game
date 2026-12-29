import {voyage,checkpointFor,sailingRoutes} from './voyage.js'
import {createHash} from 'node:crypto'
import {createCanvas} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'

if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const [state='ship',dir=join('.local-audit','context',state)]=process.argv.slice(2)
 if(!/^[a-z]+$/i.test(state)&&!sailingRoutes.includes(state))throw Error('Use a named checkpoint')
 execFileSync(process.execPath,['playtest.js',state,'--state='+checkpointFor(state),'--context',dir],{stdio:'inherit'})
}

function captionedFrame({$,world},{ms,kind,speaker,line,controls},index){
 const tile=createCanvas(480,480),c=tile.getContext('2d')
 c.fillStyle='#192532'
 c.fillRect(0,0,480,480)
 c.drawImage(kind==='film'?$('#film'):world,0,0)
 c.fillStyle='#ffd282'
 c.font='bold 15px sans-serif'
 const x=kind==='dialogue'?48:10
 if(kind==='dialogue')c.drawImage($('#portrait'),8,330)
 c.fillText(speaker,x,341,300)
 c.textAlign='right'
 c.fillText('#'+index+'   '+(ms/1000).toFixed(1)+'s',470,341)
 c.textAlign='left'
 c.font='17px sans-serif'
 c.fillStyle='#fff7dd'
 let y=363,row=''
 for(const word of line.split(/\s+/)){
  const next=row?row+' '+word:word
  if(row&&c.measureText(next).width>470-x){
   c.fillText(row,x,y);y+=21;row=word
  }else row=next
 }
 if(row){c.fillText(row,x,y);y+=21}
 c.font='14px sans-serif'
 c.fillStyle='#b9ccdb'
 c.fillText(controls,10,y,460)
 if(y+10>480)throw Error('Caption exceeds frame at '+ms)
 const out=createCanvas(480,y+10)
 out.getContext('2d').drawImage(tile,0,0)
 return out
}

// Observe the same controls and painted canvases as playtest.js, including
// silent action between spoken pages. Never touch a player's command log.
export function captureContext({$,world,play,tick,now,route,dir,revision}){
 mkdirSync(dir,{recursive:true})
 const frames=[],sheets=[],tiles=[]
 const name=n=>String(n).padStart(2,'0')+'.png'
 function saveSheet(){
  const rows=Math.ceil(tiles.length/3),height=Math.max(...tiles.map(t=>t.height))
  const sheet=createCanvas(3*488,rows*(height+8)),c=sheet.getContext('2d')
  c.fillStyle='#0a111a'
  c.fillRect(0,0,sheet.width,sheet.height)
  tiles.forEach((tile,i)=>c.drawImage(tile,4+i%3*488,4+Math.floor(i/3)*(height+8)))
  sheets.push(name(sheets.length+1))
  writeFileSync(join(dir,sheets.at(-1)),sheet.toBuffer('image/png'))
  tiles.length=0
 }
 const film=$('#wedding'),chat=$('#conversation')
 function save(kind,speaker,line,controls){
  const file='frame-'+name(frames.length+1),sheet=name(sheets.length+1)
  const scene=(kind==='film'?film:world)['aria-label']
  const pack=$('#rack').children.map(b=>(b['aria-pressed']?'* ':'')+(b['aria-label']||b.label||b.word))
  const frame={ms:now(),scene,file,sheet,kind,speaker,line,controls,pack}
  frames.push(frame)
  const tile=captionedFrame({$,world},frame,frames.length)
  tiles.push(tile)
  const data=tile.toBuffer('image/png')
  frame.hash=createHash('sha256').update(data).digest('hex')
  writeFileSync(join(dir,file),data)
  if(tiles.length===9)saveSheet()
 }
 const plan=route!==checkpointFor(route)?voyage(route):null
 const moves=plan?.moves.slice()??(route==='ship'?['S']:[])
 let current,started=0
 function verifyInventory(){
  if(!current)return
  const pack=$('#rack').children.map(b=>b.word).sort()
  if(JSON.stringify(current.pack)!==JSON.stringify(pack))
   throw Error('After '+current.action+' expected '+current.pack+' but found '+pack)
  if(world['aria-label']!==current.destination)
   throw Error('After '+current.action+' expected '+current.destination+' but reached '+world['aria-label'])
 }
 function finish(){
  if(tiles.length)saveSheet()
  const manifest={route,state:plan?.state??route,revision,sheets,frames}
  writeFileSync(join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n')
  console.log(join(dir,'manifest.json'))
 }
 let previous,quiet=0
 while(now()-started<120000){
  if(film.open){
   const speaker=$('#cast').textContent,line=$('#vows').textContent
   const label=film['aria-label'],button=$('#advance').textContent
   const key=JSON.stringify([label,speaker,line,button])
   if(previous!==key||now()-frames.at(-1).ms>=(label==='wreck'?400:800))
    save('film',speaker,line,button+($('#cut').hidden?'':' | Skip'))
   if(plan&&label==='End of this playtest'){
    if(moves.length)throw Error('Premature ending')
    verifyInventory()
    return finish()
   }
   previous=key
   quiet=0
   tick(.1)
  }else if(chat.open){
   if(!$('#accept').hidden)throw Error('Choice requires a player')
   tick(.1) // paint the new speaker's portrait after the dialog opens
   const button=$('#next').textContent
   save('dialogue',$('#speaker').textContent,$('#line').textContent,button+($('#skip').hidden?'':' | Skip'))
   play('next')
   previous=null
   quiet=0
  }else if($('dialog[open]'))throw Error('Unexpected modal')
  else if(current&&now()-started<5600){
   const elapsed=now()-started
   const motion=current.expected.some(e=>e.kind==='film')||current.action.includes('saurus')||
    ['tap flag','use DIVING bell','use GIANT porter','use LOW deckhouse','use HIGH bridge'].includes(current.action)
   const capture=motion&&[900,1700,2600,3600].includes(elapsed)
   tick(.1,capture)
   if(capture&&!$('dialog[open]'))save('motion','',$('#speech').textContent,$('#guide').textContent)
  }
  else if(++quiet<4)tick(.1) // chapter handoffs may queue an encounter on the next tick
  else{
   verifyInventory()
   save('room','',$('#speech').textContent,$('#guide').textContent)
   if(moves.length){
    const action=moves.shift()
    if(plan){
     current=action
     frames.at(-1).action=current.action
     frames.at(-1).commands=current.commands
     const selected=$('#rack').children.find(b=>String(b['aria-pressed'])==='true')
     if(selected){
      frames.at(-1).cancelSelection=selected.word
      play('esc')
     }
     started=now()
     for(const command of current.commands)play(command,.1)
    }else{
     frames.at(-1).action=action
     play(action)
    }
    quiet=0
    continue
   }
   if(plan)throw Error('Did not reach the ending')
   return finish()
  }
 }
 throw Error('Timed out waiting for a playable room')
}
