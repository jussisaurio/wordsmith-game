import {createCanvas} from '@napi-rs/canvas'
import {setImmediate} from 'node:timers/promises'
import {mkdirSync,writeFileSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {playtestDOM} from '../playtest-dom.js'
import {pixelGrid} from '../pixel-grid.js'
import {roomSamples,paintRoom} from './room-samples.js'
import {discontinuity} from './discontinuity.js'

const {values,positionals}=parseArgs({allowPositionals:true,options:{
 seconds:{type:'string',default:'32'},fps:{type:'string',default:'30'}
}})
const seconds=Number(values.seconds),fps=Number(values.fps)
if(!Number.isFinite(seconds)||seconds<=0||!Number.isInteger(fps)||fps<1)throw Error('Use a positive duration and integer fps')
const {document,OffscreenCanvas}=playtestDOM()
Object.assign(globalThis,{document,OffscreenCanvas})
const views=roomSamples(),dir='.local-audit/motion'
mkdirSync(dir,{recursive:true})
const report=[]
for(const room of positionals.length?positionals:views.keys()){
 const state=views.get(room)
 if(!state)throw Error('Unknown room '+room)
 const high=new Map()
 let last,c
 for(let i=0;i<=Math.ceil(seconds*fps);i++){
  if(i%30===0){
   await setImmediate()
   c=pixelGrid(createCanvas(480,320),{willReadFrequently:true})
  }
  paintRoom(c,state,i/fps)
  const frame=c.getImageData(0,0,480,320)
  const pixels=new Uint32Array(frame.data.buffer)
  if(last){
   const {x,y,peak}=discontinuity(last.pixels,pixels)
   const area=Math.floor(x/64)+'-'+Math.floor(y/64)
   if(peak>=80&&peak>(high.get(area)?.peak??0)){
    const pic=createCanvas(960,320),ctx=pic.getContext('2d')
    ctx.putImageData(last.frame,0,0)
    ctx.putImageData(frame,480,0)
    ctx.strokeStyle='#ff4180'
    for(const offset of [0,480])ctx.strokeRect(offset+x-1.5,y-1.5,35,35)
    const file=room+'-'+area+'.png'
    writeFileSync(dir+'/'+file,pic.toBuffer('image/png'))
    high.set(area,{room,file,peak,frame:i,x,y})
   }
  }
  last={pixels,frame}
 }
 report.push(...high.values())
 console.log(room,high.size,'areas to inspect')
}
report.sort((a,b)=>b.peak-a.peak)
writeFileSync(dir+'/report.json',JSON.stringify({seconds,fps,report},null,2))
writeFileSync(dir+'/index.html',`<!doctype html><meta charset="utf-8"><title>Motion review</title>
<style>body{background:#101721;color:#fff4d8;font:16px system-ui;margin:2em auto;width:960px}figure{margin:2em 0}figcaption{padding:10px 0;color:#9be3ce}</style>
<h1>Motion review</h1><p>Adjacent frames at ${fps} Hz. Outlines mark sudden local changes. Look for an abrupt appearance or disappearance. Blinking lights, deliberate animation cuts and fast movement can also register.</p>
<p>The strongest 32 pixel window per frame competes with nearby peaks over ${seconds} seconds. This is a sample of idle room animation, not an exhaustive verdict.</p>
`+report.map(({room,file,frame,peak})=>'<figure><figcaption>'+room+' · frame '+frame+' · '+peak+' pixels</figcaption><img src="'+file+'" alt="Before and after"></figure>').join('\n'))
console.log(report.length,'regions · http://127.0.0.1:4197/.local-audit/motion/')
