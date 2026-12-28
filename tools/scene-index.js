import {script} from '../editor/script.js'

// Only link a quotation back to the editor when its source is unambiguous.
// Explicit scene IDs take precedence over coincidentally identical wording.
export function sceneIndex(book,cards){
 const pages=script(book)
 const byLine=new Map(),scenes=new Map()
 const key=(id,text)=>JSON.stringify([id,text])
 for(const page of pages){
  let number=0
  for(const [index,line] of page.lines.entries()){
   if(line.deleted)continue
   const ref={hash:page.key+'/'+index,id:line.id,text:line.text}
   if(page.key.startsWith('venice/scenes/')){
    scenes.set(page.key.split('/').at(-1)+'.'+(++number),ref)
   }else{
    const k=key(line.id,line.text)
    byLine.set(k,byLine.has(k)?null:ref)
   }
  }
 }
 const links={},entries={},timelines={}
 for(const card of cards){
  for(const [i,text] of card.lines.entries()){
   const id=card.actors?.[i]?.id??card.id
   const ref=scenes.get(card.script)??byLine.get(key(id,text))
   if(!ref||ref.id!==id||ref.text!==text)continue
   links[card.key]??=[]
   links[card.key][i]=ref.hash
   const {context}=card
   if(context){
    const timeline=timelines[context.route]??=[]
    for(let j=timeline.length;j<context.timeline.length;j++){
     const {file,scene,speaker,line,action,ms}=context.timeline[j]
     timeline.push({file,scene,speaker,line,action,ms})
    }
    entries[ref.hash]={...ref,route:context.route,end:context.indices[i],card:card.key}
   }else if(!card.script&&!entries[ref.hash]){
    const example=card.examples.find(e=>e.frames.length)
    if(!example)continue
    entries[ref.hash]={...ref,frames:example.frames,action:example.route,card:card.key}
   }
  }
 }
 return {links,entries,timelines}
}
