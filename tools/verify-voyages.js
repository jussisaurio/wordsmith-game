import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {sailingRoutes,voyage} from './voyage.js'
import {contextRevision,readRoute} from './review-context.js'
import {veniceScripts} from './venice-dialogue.js'

const selected=process.argv.slice(2)
const routes=selected.length?selected:sailingRoutes
const root='.local-audit/voyages'
const revision=contextRevision()
const cards=veniceScripts().map(({card})=>card)
mkdirSync(root,{recursive:true})
const covered=new Set()
for(const name of routes){
 const plan=voyage(name)
 const dir=mkdtempSync(join(root,name+'-'))
 try{
  execFileSync(process.execPath,['tools/capture-context.js',name,dir],{stdio:['ignore','ignore','inherit']})
  const find=readRoute(plan,revision,path=>readFileSync(join(dir,path.split('/').at(-1))))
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
