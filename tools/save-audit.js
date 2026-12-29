import {parseArgs,isDeepStrictEqual} from 'node:util'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {plan,recoveryRoutes} from './recovery.js'

// Compare game facts independently of the password encoding. Engine
// references, static definitions and the unsaved Undo stack stay out.
function facts(s){
 const {world,lex,sites,layout,bindings,production,history,queue,selected,pending,...progress}=s
 const machines=production&&{
  mills:production.mills.map(({input,mill})=>({input,mill})),
  kitchens:production.kitchens.map(({work,baking,bakeSource,baked})=>({work,baking,bakeSource,baked}))
 }
 const fixtures=bindings&&[...bindings].flatMap(([key,{drawn,engaged}])=>
  drawn||engaged?[[key,drawn,engaged]]:[])
 const encode=(_,v)=>v instanceof Set?[...v]:v instanceof Map?Object.fromEntries(v):v
 return JSON.parse(JSON.stringify({...progress,...world.snapshot(),machines,fixtures},encode))
}

export function checkpoints(name){
 const {open,actions}=plan(name)
 const g=open(),positions=[]
 for(const [index,action] of actions.entries()){
  // A pending choice must be resolved before saving.
  if(action[0]!=='accept')positions.push({index,code:g.save(),expected:facts(g.s)})
  if(!g.act(action))throw Error(name+' failed at '+(index+1))
  if(g.won())return {name,actions:actions.slice(0,index+1),positions}
 }
 throw Error(name+' never finished')
}

export function verify({name,actions,positions}){
 const {open}=plan(name)
 let moves=0
 if(!actions.length||!positions.length)throw Error('Empty route '+name)
 for(const {index,code,expected} of positions){
  const prefix=name+' step '+(index+1)
  try{
   if(!code)throw Error('Missing password')
   const g=open(code),actual=facts(g.s)
   const keys=new Set([...Object.keys(expected),...Object.keys(actual)])
   for(const key of keys)if(!isDeepStrictEqual(actual[key],expected[key]))
    throw Error('Changed '+key+' after reload')
   for(let i=index;i<actions.length&&!g.won();i++){
    if(!g.act(actions[i]))throw Error('Failed at '+(i+1)+' '+actions[i].join(' '))
    moves++
   }
   if(!g.won())throw Error('Ending unreachable by original inputs')
  }catch(error){throw Error(prefix+' — '+error.message,{cause:error})}
 }
 return moves
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const {values,positionals}=parseArgs({allowPositionals:true,options:{
  save:{type:'string'},compare:{type:'string'}
 }})
 if(values.compare&&(values.save||positionals.length))throw Error('Use --compare alone')
 const corpus=values.compare?JSON.parse(readFileSync(values.compare,'utf8')):
  {format:'wordsmith-saves-1',routes:(positionals.length?positionals:recoveryRoutes).map(checkpoints)}
 if(corpus?.format!=='wordsmith-saves-1'||!corpus.routes?.length)throw Error('Expected a save corpus')
 let count=0,moves=0
 for(const route of corpus.routes){
  moves+=verify(route)
  count+=route.positions.length
 }
 if(values.save)writeFileSync(values.save,JSON.stringify(corpus),{flag:'wx'})
 console.log(corpus.routes.length,'routes,',count,'password reloads,',moves,'subsequent moves to completion')
}
