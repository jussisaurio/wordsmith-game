import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const template=new URL('./room-gallery.html',import.meta.url)
export function roomGallery(root,{save,compare,frames,fps}){
 if(save!==undefined&&compare!==undefined)throw Error('Choose --save NAME or --compare NAME')
 const name=save??compare
 if(name===undefined)return
 if(!/^[a-z0-9_-]+$/i.test(name))throw Error('Use an alphanumeric snapshot name')
 const dir=join(root,'snapshots',name),path=join(dir,'rooms.json')
 const before=compare?JSON.parse(readFileSync(path,'utf8')):null
 const count=Number(frames??before?.count??3),rate=Number(fps??before?.rate??30)
 if(!Number.isSafeInteger(count)||count<1||!Number.isFinite(rate)||rate<=0)throw Error('Use a positive frame count and rate')
 if(before&&(before.count!==count||before.rate!==rate))throw Error('Use the same frame count and rate as the baseline')
 const current={count,rate,rooms:{}}
 if(!before){
  mkdirSync(join(root,'snapshots'),{recursive:true})
  mkdirSync(dir)
 }
 // Save identical frames just once, including static scenes and repeated cycles.
 const known=new Set(Object.values(before?.rooms??{}).flat())
 function sample(room,pixels,canvas){
  const key=createHash('sha256').update(pixels).digest('hex')
  if(!known.has(key)&&!existsSync(join(dir,key+'.png'))){
   writeFileSync(join(dir,key+'.png'),canvas.toBuffer('image/png'),{flag:'wx'})
   known.add(key)
  }
  ;(current.rooms[room]??=[]).push(key)
 }
 function finish(){
  const changed=[]
  for(const room of new Set([...Object.keys(current.rooms),...Object.keys(before?.rooms??{})])){
   const next=current.rooms[room],prior=before?.rooms[room]
   if(next&&next.length!==count)throw Error('Incomplete room '+room)
   if(before){
    const first=next&&prior?next.findIndex((v,i)=>v!==prior[i]):0
    if(first>=0)changed.push({room,first})
   }
  }
  const data=JSON.stringify({name,before,current,changed}).replaceAll('<','\\u003c')
  if(!before)writeFileSync(path,JSON.stringify(current),{flag:'wx'})
  const out=join(dir,before?'comparison.html':'index.html')
  writeFileSync(out,readFileSync(template,'utf8').replace('/* DATA */',()=>data))
  return {out,changed}
 }
 return {count,rate,sample,finish}
}
