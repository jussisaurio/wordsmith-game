import {parseArgs} from 'node:util'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {audit,reproduce} from './recovery.js'
import {allRoutes} from './venice-play.js'

const {values,positionals}=parseArgs({allowPositionals:true,options:{
 all:{type:'boolean'},replay:{type:'string'},depth:{type:'string',default:'2'},
 single:{type:'boolean'},output:{type:'string'}
}})
const depth=Number(values.depth)
if(!Number.isInteger(depth)||depth<0||depth>3)throw Error('Choose a depth from 0 to 3')
if(values.replay){
 const {examples,unresolved}=JSON.parse(readFileSync(values.replay,'utf8'))
 let blocked=0
 for(const row of [...examples,...unresolved]){
  const result=reproduce(row,depth)
  if(result.blocked)blocked++
 }
 console.log(examples.length,'verified solutions,',unresolved.length,'retried,',blocked,'still unresolved')
 if(blocked)process.exitCode=1
}else{
 const names=values.all?[...Array.from({length:30},(_,i)=>'village'+i),'ship',...allRoutes]:
  positionals.length?positionals:['village0','ship','voyage']
 const report={depth,chain:!values.single,routes:[],examples:[],unresolved:[]}
 const dir='.local-audit/recovery'
 mkdirSync(dir,{recursive:true})
 const out=values.output??dir+'/latest.json'
 let total=0
 for(const name of names){
  const cases=audit(name,report)
  const open=cases.filter(row=>row.blocked)
  const counts=Array.from({length:depth+1},(_,n)=>cases.filter(row=>row.repairs===n).length)
  for(const n of counts.keys()){
   const witness=cases.find(row=>row.repairs===n)
   if(witness)report.examples.push(witness)
  }
  report.unresolved.push(...open)
  report.routes.push({name,total:cases.length,counts,unresolved:open.length})
  total+=cases.length
  console.log(name,cases.length,'detours,',counts.join('/'),'by repair length,',open.length,'unresolved')
  writeFileSync(out,JSON.stringify(report,null,2)+'\n')
 }
 const gaps=report.unresolved.length
 console.log(total-gaps,'verified finishes,',gaps,'inconclusive. Report:',out)
 if(gaps)process.exitCode=1
}
