import {cast,turns,canExtend} from '../dialogue-turns.js'
import {assembleScenes} from '../venice-lines.js'
import {labels} from '../venice-map.js'
import {titles} from '../town-lines.js'
import {passengers,passengerLines} from '../rail-story.js'
import {briefs} from '../venice-briefs.js'

export const chapters={village:'Marigold Valley',junction:'Silver Junction',venice:'Venice',asides:'Item asides'}
const human=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase())
const role={opening:'miller',kitchen:'baker',conductor:'porter',fittings:'ned',fallback:'Various',nedCloak:'ned',omelette:'chef'}
function references(obj){
 const result=Array.isArray(obj)?[]:{}
 for(const [key,value] of Object.entries(obj)){
  result[key]=typeof value==='string'||typeof value.text==='string'?{obj,key}:references(value)
 }
 return result
}
export function script(book){
 const pages=[]
 for(const [chapter,groups] of Object.entries(book)){
  const name=id=>id==='hero'?'Wordsmith':(chapter==='venice'?labels:titles)[id]??human(id)
  function page(key,title,section){
   const lines=[]
   const speakers=(cast[chapter]??[]).map(id=>({id,name:name(id)}))
   const [group,contact]=key.split('/')
   pages.push({key:chapter+'/'+key,title,section,chapter,lines,speakers,brief:chapter==='venice'?briefs[key.split('/')[1]]:null})
   let beat=0
   return (obj,key,base,cue='')=>{
    const slot=beat++
    let variant=cue
    if(['topics','reception'].includes(group))variant=[cue,'Visit '+(Number(key)+1)].filter(Boolean).join(' · ')
    if(group==='departure')variant=''
    if(group==='trades'&&groups.trades[contact].before&&cue!=='Refusal')variant='Handover'
    const read=()=>obj[key]?.omit?[[obj[key].speaker??base,obj[key].text]]:turns(base,obj[key])
    function write([[id,text],...after]){
     const value={text}
     if(id!==base)value.speaker=id
     if(after.length)value.after=after
     obj[key]=id===base&&!after.length?text:value
    }
    const editable=canExtend(chapter,group,key)
    read().forEach((_,offset)=>{
     lines.push({obj,key,base,slot,offset,editable,cue:variant,detail:variant!==cue?cue:"",
      get id(){return read()[offset][0]},
      get speaker(){return name(this.id)},
      get text(){return read()[offset][1]},
      set text(text){const rows=read();rows[offset]=[this.id,text];write(rows)},
      revoice(id){const rows=read();rows[offset]=[id,this.text];write(rows)},
      insert(id,text=''){const rows=read();rows.splice(offset+1,0,[id,text]);write(rows)},
      get deleted(){return !!obj[key]?.omit},
      restore(){write(read())},
      remove(){
       const rows=read()
       rows.splice(offset,1)
       if(rows.length)write(rows)
       else obj[key]={text:this.text,omit:true,...this.id===base?{}:{speaker:this.id}}
      }
     })
    })
   }
  }
  for(const [group,contents] of Object.entries(groups)){
   if(group==='scenes'){
    for(const [scene,rows] of Object.entries(assembleScenes(contents))){
     const add=page(group+'/'+scene,human(scene),'Scenes')
     for(const row of rows)add(row,1,row[0])
    }
    continue
   }
   if(group==='departure'||group==='wedding'){
    const cuts=group==='wedding'?
     {Wedding:contents.slice(0,13),Darkroom:contents.slice(13)}:
     {'First loop':[0,1,3],'Repeat loop':[0,2],'At sea':[0,4],'Lighthouse Pier':[0,5,6,'arrival',7,8,9,10]}
    for(const [title,sequence] of Object.entries(cuts)){
     const add=page(group+'/'+title.replaceAll(' ','-'),title,'Scenes')
     for(const ref of sequence){
      if(ref==='arrival'){add(groups.conductor,'line','porter','First visit');continue}
      const row=typeof ref==='number'?contents[ref]:ref
      add(row,1,row[0])
     }
    }
    continue
   }
   if(Array.isArray(contents)){
    const add=page(group,human(group),'Scenes')
    contents.forEach((v,i)=>Array.isArray(v)?add(v,1,v[0]):add(contents,i,role[group]))
    continue
   }
   function variants(add,id,obj,cue=''){
    for(const [k,v] of Object.entries(obj)){
     const label=Array.isArray(obj)?cue:[cue,human(k)].filter(Boolean).join(' · ')
     if(typeof v==='string'||typeof v?.text==='string')add(obj,k,id,label)
     else variants(add,id,v,label)
    }
   }
   if(role[group]||chapter==='asides'){
    const id=role[group]??'Wordsmith'
    variants(page(group,human(group),name(id)),id,contents)
   }else for(const [actor,rows] of Object.entries(contents)){
    const id=role[actor]??(chapter==='junction'?passengers[actor]?.voice:null)??actor
    const add=page(group+'/'+actor,name(actor),human(group))
    if(group==='passengers'&&rows.greeting){
     const intro=references(rows),check=references(groups.conductor)
     const first=passengerLines(intro,rows.first?'first':'blocked',{rusty:!!intro.rusty,blocked:[check.empty,check.blocked]})
     for(const {obj,key} of first)add(obj,key,id,'First meeting')
    }
    variants(add,id,rows)
   }
  }
 }
 return pages
}
