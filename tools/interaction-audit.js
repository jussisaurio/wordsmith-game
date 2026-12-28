// A lexical tripwire for the gameplay layer. This deliberately does not infer
// aliases, dynamically generated property names, or the semantics of strings.
import {readFileSync,readdirSync} from 'node:fs'
import {basename,join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {rooms} from '../venice-map.js'
import {sites} from '../town-map.js'

const root=fileURLToPath(new URL('../',import.meta.url))
const fixtures=new Set([...Object.keys(rooms),...Object.values(rooms).flatMap(room=>Object.keys(room.sites)),...Object.keys(sites),...Object.values(sites).flatMap(Object.keys)])
const projections=new Set(['bag','objects','contents','heat','cargo','drive','fuel','ignition','bin'])
const mutators=new Set(['push','pop','shift','unshift','splice','copyWithin','fill','reverse','sort','set','add','delete','clear'])
const assignment=new Set(['=','++','--','+=','-=','*=','/=','%=','&&=','||=','??=','&=','|=','^='])
const equality=new Set(['===','!==','==','!='])
const word=/^[A-Z][A-Z -]*[A-Z]$/

// Keep line numbers and match paired brackets, including multiline lookups.
function tokenize(source){
 const pattern=/\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|[\w$]+|[!=]==?|=>|\?\?=?|\?\.|\+\+|--|&&=?|\|\|=?|[-+*/%&|^]=|[^\s]/g
 const tokens=[],stack=[]
 let line=1,offset=0
 for(const {0:value,index} of source.matchAll(pattern)){
  for(;offset<index;offset++)if(source[offset]==='\n')line++
  if(value.startsWith('//')||value.startsWith('/*'))continue
  if('([{'.includes(value))stack.push(tokens.length)
  if(')]}'.includes(value)&&stack.length)tokens[stack.pop()].end=tokens.length
  tokens.push({value,line})
 }
 return tokens
}

function writesProjection(tokens,i){
 const at=k=>tokens[k]?.value
 let j=i+1
 if(at(j)==='.'||at(j)==='?.')j++
 if(at(j)==='['&&tokens[j].end===j+2){
  if(!projections.has(at(j+1).slice(1,-1)))return false
  j+=3
 }else if(!projections.has(at(j++)))return false
 while(j<tokens.length){
  if(at(j)==='['&&tokens[j].end){j=tokens[j].end+1;continue}
  if(at(j)!=='.'&&at(j)!=='?.')break
  if(mutators.has(at(j+1))&&at(j+2)==='(')return true
  j+=2
 }
 return ['delete','++','--'].includes(at(i-1))||assignment.has(at(j))||
   at(i-1)==='('&&['assign','defineProperty','set','deleteProperty'].includes(at(i-2))
}

export function inspect(file,source){
 const rules=['town-rules.js','venice-rules.js'].includes(basename(file)),tokens=tokenize(source)
 const findings=[]
 const at=k=>tokens[k]?.value
 for(let i=0;i<tokens.length;i++){
  const {value:v,line}=tokens[i],prev=at(i-1),next=at(i+1)
  const method=next==='('&&/^[a-zA-Z_$]/.test(v)&&at(tokens[i+1].end+1)==='{'&&
    !['if','switch','for','while','catch','function'].includes(v)
  const report=(code,message,level='error')=>findings.push({file,line,level,code,message})
  if(rules){
   if(method||equality.has(v)||['function','class','=>','if','switch','?','&&','||','for','while'].includes(v)){
    report('rule-code','Keep rules declarative. Move behavior to a shared handler.')
   }
   continue
  }
  if(/^['"`]/.test(v)){
   const literal=v.slice(1,-1)
   if(word.test(literal)||literal.includes('|')&&literal.split('|').every(w=>word.test(w)))
    report('word',v+' belongs in the item catalog or recipe data.')
   if(fixtures.has(literal)&&(equality.has(prev)||equality.has(next)||prev==='case'))
    report('fixture',v+' is a named location check. Review the fixture capabilities.','review')
  }else if(word.test(v)&&(prev==='.'||prev==='?.'||(next===':'&&[',','{'].includes(prev)))){
   report('word',v+' is a spelling used as a property in gameplay logic.')
  }
  if((v==='s'||v==='state')&&writesProjection(tokens,i))
   report('mutation','Change ownership through a world transaction.')
  if(method||v==='=>'&&next==='{'){
   const body=method?tokens[i+1].end+1:i+1
   const end=tokens[body]?.end
   if(!end)continue
   const span=tokens[end].line-line+1
   const branches=tokens.slice(body,end).filter(t=>['if','case','?'].includes(t.value)).length
   if(branches>=8||span>=40){
    const name=method?v:'arrow function'
    report('dispatch',name+' has '+branches+' decisions in '+span+' lines.','review')
   }
  }
 }
 return findings
}

export function audit(paths=[]){
 const files=paths.length?paths:readdirSync(root).filter(name=>
  /^(?:venice-(?:engine|rules|physics|race|repairs|post)|chapter-(?:session|craft|grid)|play-session|word-joins|pickup-action)\.js$/.test(name)||
  /^town-(?:engine|process|world|interactions?|rules)(?:-[\w-]+)?\.js$/.test(name))
 return files.flatMap(file=>inspect(file,readFileSync(paths.length?file:join(root,file),'utf8')))
}

export function format(issue){
 return issue.file+':'+issue.line+' '+issue.level+' ['+issue.code+'] '+issue.message
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const issues=audit(process.argv.slice(2))
 for(const issue of issues)console.log(format(issue))
 const errors=issues.filter(x=>x.level==='error').length
 console.log('Interaction audit — '+errors+' errors, '+(issues.length-errors)+' for review')
 if(errors)process.exitCode=1
}
