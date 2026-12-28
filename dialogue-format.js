import {cast,canExtend} from './dialogue-turns.js'
import shape from './dialogue-shape.json' with {type:'json'}

export function validateDialogue(data){
 function check(value,spec,path){
  const fail=reason=>{throw new Error(path+' — '+reason)}
  if(spec===1&&value&&typeof value==='object'){
   const [,chapter,group]=path.split('.')
   if(!canExtend(chapter,group,path.split('.').at(-1))||Array.isArray(value))fail('Unexpected conversation')
   if(Object.keys(value).some(k=>!['speaker','text','after','omit'].includes(k)))fail('Unknown turn field')
   const speaker=id=>{if(!cast[chapter].includes(id))fail('Unknown speaker '+id)}
   if('omit' in value&&(value.omit!==true||'after' in value))fail('Invalid deleted turn')
   if('speaker' in value)speaker(value.speaker)
   check(value.text,'line',path+'.text')
   if('after' in value){
    if(!Array.isArray(value.after)||!value.after.length||value.after.length>100)fail('Expected 1–100 added turns')
    for(const [i,row] of value.after.entries()){
     if(!Array.isArray(row)||row.length!==2)fail('Expected a speaker and text')
     speaker(row[0])
     check(row[1],'line',path+'.after.'+i)
    }
   }
   return
  }
  if(typeof spec!=='object'){
   if(typeof value!=='string'||!value.trim()||value.length>500||/[\p{Cc}]/u.test(value))fail('Expected one nonempty line of up to 500 characters')
   if(spec!==1&&spec!=='line'&&spec!=='ingredients'&&value!==spec)fail('Expected speaker '+spec)
   if(/[{}]/.test(spec==='ingredients'?value.replace('{ingredients}',''):value)||spec==='ingredients'&&!value.includes('{ingredients}'))fail('Invalid placeholders')
   return
  }
  if(!value||typeof value!=='object'||Array.isArray(value)!==Array.isArray(spec))fail('Unexpected format')
  for(const key of Object.keys(spec)){
   if(!Object.hasOwn(value,key))fail('Missing '+key)
   check(value[key],spec[key],path+'.'+key)
  }
  for(const key of Object.keys(value))if(!Object.hasOwn(spec,key))fail('Unknown field '+key)
 }
 check(data,shape,'dialogue')
 return data
}
