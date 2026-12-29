import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {isDeepStrictEqual,parseArgs} from 'node:util'
import {voyage} from './voyage.js'
import {allRoutes} from './venice-play.js'
import {contextRevision,readRoute} from './review-context.js'
import {veniceScripts} from './venice-dialogue.js'

const {values:{paint:compare,uneven,fps},positionals:selected}=parseArgs({
 allowPositionals:true,options:{uneven:{type:'boolean'},paint:{type:'boolean'},fps:{type:'string',default:'10'}}
})
if(!Number.isInteger(+fps)||fps<10||fps>240)throw Error('Use an integer --fps between 10 and 240')
console.log('Simulating at',fps,'frames per second',uneven?'with dropped frames':'')
const routes=selected.length?selected:allRoutes
const root='.local-audit/voyages'
const revision=contextRevision()
const cards=veniceScripts().map(({card})=>card)
mkdirSync(root,{recursive:true})
const covered=new Set()
for(const name of routes){
 const plan=voyage(name)
 const dir=mkdtempSync(join(root,name+'-'))
 try{
  function capture(path,paint){
   execFileSync(process.execPath,['tools/capture-context.js',name,path],{
    stdio:['ignore','ignore','inherit'],env:{...process.env,WORDSMITH_FPS:fps,WORDSMITH_UNEVEN:uneven?'1':'0',WORDSMITH_PAINT_ALL:paint}})
   const find=readRoute(plan,revision,file=>readFileSync(join(path,file.split('/').at(-1))))
   return {find,frames:JSON.parse(readFileSync(join(path,'manifest.json'))).frames}
  }
  const {find,frames}=capture(dir,compare?'0':process.env.WORDSMITH_PAINT_ALL??'0')
  if(compare){
   const full=capture(join(dir,'full'),'1').frames
   const diff=frames.findIndex((f,i)=>!isDeepStrictEqual(f,full[i]))
   if(diff!==-1||full.length!==frames.length)
    throw Error('Rendering intermediate frames changed playback at '+(frames[diff]?.file??'the end'))
   console.log(name,frames.length,'identical PNGs with and without intermediate paints')
  }
  const scripts=new Set(cards.filter(find).map(c=>c.script))
  for(const page of plan.pages){
   if(!scripts.has(page.script))throw Error('No matching card for '+page.script)
   covered.add(page.script)
  }
  console.log(name,plan.moves.length,'actions,',scripts.size,'script cards verified')
  rmSync(dir,{recursive:true})
 }catch(error){
  console.error(name,'failed. Review the captured frames in',dir,error.message)
  process.exitCode=1
 }
}
console.log(covered.size,'distinct script cards matched across the selected routes. No verdicts recorded.')
