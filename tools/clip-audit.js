import {createCanvas} from '@napi-rs/canvas'
import {setImmediate} from 'node:timers/promises'
import {writeFileSync,mkdirSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {playtestDOM} from '../playtest-dom.js'
import {pixelGrid} from '../pixel-grid.js'
import {roomSamples,paintRoom} from './room-samples.js'

const {values,positionals}=parseArgs({allowPositionals:true,options:{samples:{type:'string',default:'32'}}})
const samples=Number(values.samples)
if(!Number.isSafeInteger(samples)||samples<1)throw Error('Use a positive sample count')
const {document,OffscreenCanvas}=playtestDOM()
Object.assign(globalThis,{document,OffscreenCanvas})
const views=roomSamples()
const root='.local-audit/clips'
mkdirSync(root,{recursive:true})
const report=[]
const rows=[]
for(const room of positionals.length?positionals:views.keys()){
 const state=views.get(room)
 if(!state)throw Error('Unknown room '+room)
 const cases=new Map()
 for(let i=0;i<samples;i++){
  const t=i*.473
  function render(omit){
   const c=pixelGrid(createCanvas(480,320),{willReadFrequently:true})
   const clip=c.clip,sites=[]
   c.clip=(...args)=>{
    if(sites.length!==omit)clip(...args)
    const source=new Error().stack.split('\n')[2]
    sites.push(source.match(/([^/]+\.js:\d+):\d+/)?.[1]??'mask')
   }
   paintRoom(c,state,t)
   return {sites,canvas:c.canvas,pixels:new Uint32Array(c.getImageData(0,0,480,320).data.buffer)}
  }
  const normal=render()
  for(const [index,site] of normal.sites.entries()){
   const key=site+'-'+index
   const other=render(index)
   let x=480,y=320,right=0,bottom=0,pixels=0
   for(let p=0;p<normal.pixels.length;p++)if(normal.pixels[p]!==other.pixels[p]){
    pixels++
    const u=p%480,v=Math.floor(p/480)
    x=Math.min(x,u);y=Math.min(y,v);right=Math.max(right,u);bottom=Math.max(bottom,v)
   }
   if(!pixels)continue
   const old=cases.get(key)
   if(old&&pixels<=old.pixels){old.hits++;continue}
   // Keep the entire scene so a cut edge can be judged against the scenery.
   const output=createCanvas(960,320),ctx=output.getContext('2d')
   ctx.drawImage(normal.canvas,0,0)
   ctx.drawImage(other.canvas,480,0)
   ctx.strokeStyle='#ff4180';ctx.lineWidth=1
   for(const offset of [0,480])ctx.strokeRect(offset+x-2.5,y-2.5,right-x+5,bottom-y+5)
   const file=room+'-'+index+'.png'
   writeFileSync(root+'/'+file,output.toBuffer('image/png'))
   cases.set(key,{room,site,file,pixels,x,y,right,bottom,time:+t.toFixed(3),hits:(old?.hits??0)+1})
  }
  if(i%4===0)await setImmediate()
 }
 for(const item of cases.values()){
  report.push(item)
  const {site,file,pixels,hits,time}=item
  console.log(room,site,pixels,'pixels at',time,'s ·',hits+'/'+samples)
  rows.push('<figure><figcaption>'+room+' · '+site+' · '+time+' s · '+pixels+' pixels · '+hits+'/'+samples+' samples</figcaption><img src="'+file+'" alt="Rendered and unmasked views"></figure>')
 }
}
writeFileSync(root+'/report.json',JSON.stringify({samples,report},null,2))
writeFileSync(root+'/index.html',`<!doctype html><meta charset="utf-8"><title>Clipping review</title>
<style>body{background:#101721;color:#fff4d8;font:16px system-ui;margin:2em auto;width:960px}figure{margin:2em 0}figcaption{padding:10px 0;color:#9be3ce}img{image-rendering:pixelated}</style>
<h1>Clipping review</h1><p>Game on the left. One mask removed on the right. Pink outlines mark changed pixels. Check the scenery at each boundary. Masks at windows and underwater can be intentional.</p>
<p>Samples come from the first reachable view of each room. This catches active canvas clips. Cached backdrops, canvas edges and later paint covering a sprite need separate review.</p>`+rows.join('\n'))
console.log(report.length,'masks to inspect · http://127.0.0.1:4197/.local-audit/clips/')
