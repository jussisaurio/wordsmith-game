// Report local module dependencies without evaluating the game or tools.
import {readFileSync,readdirSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {parseSync} from 'vite'

export function dependencies(file,source){
 const {module,program,errors}=parseSync(file,source)
 if(errors.length)throw Error('Cannot inspect '+file+': '+errors[0].message)
 const exports=new Set(),imports=new Map()
 function add(request,names){
  if(!request.startsWith('.'))return
  const path=join(dirname(file),request.split(/[?#]/)[0])
  const used=imports.get(path)??new Set()
  for(const name of names)used.add(name??'*')
  imports.set(path,used)
 }
 const refs=new Set()
 let cli=false
 function walk(node){
  if(!node||typeof node!=='object'||node.type==='ImportDeclaration')return
  if(node.type==='MemberExpression'&&node.object.name==='process'&&node.property.name==='argv')cli=true
  if(node.type==='Identifier')refs.add(node.name)
  if(node.type==='ImportExpression'){
   const arg=node.source
   const prefix=arg.type==='BinaryExpression'&&arg.operator==='+'?arg.left.value:undefined
   const path=arg.value??(prefix?.includes('?')?prefix.split('?')[0]:undefined)
   if(typeof path!=='string')throw Error('Cannot resolve dynamic import in '+file)
   add(path,['*'])
  }
  if(node.type==='NewExpression'&&node.callee.name==='Worker'){
   const url=node.arguments[0]
   if(url.callee?.name!=='URL'||typeof url.arguments[0]?.value!=='string')throw Error('Cannot resolve worker in '+file)
   add(url.arguments[0].value,[])
  }
  for(const child of Object.values(node))if(typeof child==='object')walk(child)
 }
 if(module.staticImports.length||module.dynamicImports.length||source.includes('Worker')||source.includes('argv'))walk(program)
 const unusedImports=[]
 const symbol=s=>s.kind==='Default'?'default':s.name
 for(const {moduleRequest,entries} of module.staticImports){
  for(const e of entries)if(!refs.has(e.localName.value))unusedImports.push(e.localName.value)
  add(moduleRequest.value,entries.map(e=>symbol(e.importName)))
 }
 for(const group of module.staticExports)for(const e of group.entries){
  const name=symbol(e.exportName)
  if(name)exports.add(name)
  if(e.moduleRequest)add(e.moduleRequest.value,[symbol(e.importName)])
 }
 return {imports,exports,unusedImports,cli}
}

export function inspect(graph,roots){
 const used=new Map(),cycles=[],seen=new Set(),missing=[],paths=new Map()
 function visit(file,via){
  const index=via.indexOf(file)
  if(index>=0){cycles.push([...via.slice(index),file]);return}
  if(seen.has(file))return
  seen.add(file)
  paths.set(file,[...via,file])
  if(!graph.has(file)){
   if(/\.m?js$/.test(file))missing.push([...via,file])
   return
  }
  for(const [path,names] of graph.get(file).imports){
   const exports=used.get(path)??new Set()
   for(const name of names)exports.add(name)
   used.set(path,exports)
   visit(path,[...via,file])
  }
 }
 for(const root of roots)visit(root,[])
 const unused=[]
 for(const file of seen){
  if(!graph.has(file)||used.get(file)?.has('*'))continue
  for(const name of graph.get(file).exports)if(!(name==='default'&&roots.includes(file))&&!used.get(file)?.has(name))unused.push(file+' '+name)
 }
 return {files:[...seen].sort(),cycles,missing,unused:unused.sort(),paths}
}

function run(){
 const graph=new Map()
 for(const dir of ['.','tools','design','editor','studio','lab','lexicon']){
  for(const name of readdirSync(dir).sort()){
   if(!/\.m?js$/.test(name))continue
   const file=join(dir,name)
   graph.set(file,dependencies(file,readFileSync(file,'utf8')))
  }
 }
 const game=inspect(graph,['town.js'])
 const simulation=inspect(graph,['town-engine.js','venice-engine.js','chapter-session.js','town-interactions.js'])
 const forbidden=simulation.files.filter(f=>/(?:-art|-view|-ui|-sound|-music|-foley|^town|^venice|^pixel-.*)\.js$/.test(f))
 const boundaries=forbidden.map(file=>simulation.paths.get(file))
 const all=inspect(graph,['town.js','editor/editor.js','studio/studio.js','lab/desk.js','lab/routes.js','lab/layout.js','playtest.js','vite.config.js',
  ...[...graph.keys()].filter(file=>graph.get(file).cli||file.startsWith('tools/')||file.startsWith('design/')||file.endsWith('.test.js'))])
 const unreferenced=[...graph].flatMap(([file,g])=>g.unusedImports.map(name=>file+' '+name))
 const orphan=[...graph.keys()].filter(file=>!all.files.includes(file))
 console.log(graph.size,'modules scanned,',game.files.length,'files on game paths')
 for(const [label,list] of Object.entries({boundaries,orphan,missing:all.missing,cycles:all.cycles,unreferenced,unused:all.unused})){
  console.log(label,list.length)
  for(const row of list)console.log(' ',Array.isArray(row)?row.join(' → '):row)
 }
 if(all.missing.length||boundaries.length)process.exitCode=1
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run()
