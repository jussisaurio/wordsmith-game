// Treat imported recordings as data. No recorded action is executed.
export const starts={title:'Title screen',wedding:'Wedding',station:'Silver Junction',ship:'Ship crossing',venice:'Venice'}
export const limit=96*1024*1024
const kinds=new Set(['start','input','change','film','mark','stop'])
const fail=message=>{throw Error(message)}
function png(value){
 if(typeof value!=='string'||value.length>1024*1024||!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value))return false
 const header=atob(value.slice(22,54))
 const size=new DataView(Uint8Array.from(header,c=>c.charCodeAt(0)).buffer)
 return header.startsWith('\x89PNG\r\n\x1a\n')&&header.slice(12,16)==='IHDR'&&size.getUint32(16)===480&&size.getUint32(20)===320
}
const short=s=>typeof s==='string'&&s.length<=4096
const coordinate=p=>Array.isArray(p)&&p.length===2&&p.every((n,i)=>Number.isInteger(n)&&n>=0&&n<(i?320:480))
export function validate(data){
 if(data?.format!=='wordsmith-film-1'||!Object.hasOwn(starts,data.start)||typeof data.start!=='string')fail('Choose a Wordsmith playtest recording.')
 const {images,frames}=data
 if(!Array.isArray(images)||!images.length||images.length>5000||!images.every(png))fail('The recording has invalid game images.')
 if(!Array.isArray(frames)||!frames.length||frames.length>5000)fail('The recording has no frames or too many frames.')
 let last=0
 for(const [i,f] of frames.entries()){
  if(!f||!Number.isSafeInteger(f.ms)||f.ms<last||f.ms>86400000||!kinds.has(f.kind)||
   ![f.action,f.scene,f.speaker,f.line,f.status,f.device].every(short)||
   !Number.isInteger(f.image)||f.image<0||f.image>=images.length||
   !Array.isArray(f.pack)||f.pack.length>256||!f.pack.every(short)||
   !Array.isArray(f.points)||f.points.length>2||!f.points.every(coordinate))
   fail('Invalid frame '+(i+1))
  last=f.ms
 }
 return data
}

export function timeline(start){
 const data={format:'wordsmith-film-1',start,images:[],frames:[]}
 const seen=new Map()
 let bytes=256
 return {data,
  append(frame,picture){
   if(data.frames.length===5000||frame.ms>86400000)return false
   const fresh=!seen.has(picture)
   const size=(fresh?picture.length+4:0)+JSON.stringify(frame).length*3+48
   if(size+bytes>limit)return false
   bytes+=size
   if(fresh){
    seen.set(picture,data.images.length)
    data.images.push(picture)
   }
   data.frames.push({...frame,image:seen.get(picture)})
   return true
  }
 }
}
export function time(ms){
 const seconds=Math.floor(ms/1000)
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100)
}
export function filtered(frames,term='',marks=false){
 const text=term.trim().toLowerCase()
 return frames.flatMap((f,i)=>{
  if(marks&&f.kind!=='mark')return []
  if(text&&![f.scene,f.line,f.speaker,f.status,f.action,...f.pack].join(' ').toLowerCase().includes(text))return []
  return [i]
 })
}
export function point(rect,x,y){
 if(x<rect.left||y<rect.top||x>=rect.right||y>=rect.bottom)return
 return [Math.floor((x-rect.left)*480/rect.width),Math.floor((y-rect.top)*320/rect.height)]
}
