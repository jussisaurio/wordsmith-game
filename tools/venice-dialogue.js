import {book} from '../dialogue.js'
import {turns} from '../dialogue-turns.js'
import {scenes,lines,assembleScenes} from '../venice-lines.js'
import {labels,rooms} from '../venice-map.js'
import {validateEncounters} from './scene-briefs.js'
import {profileFor} from './review-cast.js'

// Script inventory only. These flag combinations do not prove reachability.
export function veniceScripts(sequences=scenes){
 if(sequences===scenes)validateEncounters(assembleScenes(book.venice.scenes))
 const cards=[]
 function add(script,id,pages,previous=[]){
  const speaker=labels[id]
  if(!speaker||!Array.isArray(pages)||!pages.length||
    pages.some(line=>typeof line!=='string'||!line.trim()||/\b(undefined|null)\b/.test(line)))
   throw Error('Invalid Venice dialogue in '+script)
  const card={room:'venice-chapter',script,id,speaker,lines:pages}
  profileFor(card)
  cards.push({card,example:{route:'Venice script only → '+script,previous:[...previous],frames:[]}})
 }
 for(const [scene,sequence] of Object.entries(sequences)){
  const previous=[]
  for(const [index,[id,line]] of sequence.entries()){
   add(scene+'.'+(index+1),id,[line],previous)
   previous.push(labels[id]+'  '+line)
  }
 }
 const bridge={clearBridge:true},hall={...bridge,clearBell:true}
 const states=[{},{honoured:true},{honoured:true,abdicated:true},bridge,hall,{...hall,bell:'DIVING BELL'},
  {...hall,awakeBill:true},{...hall,awakeWalrus:true},{...hall,abdicated:true},{...hall,dotRide:true},
  {...hall,scouted:true},{...hall,boarded:true},{...hall,loaded:true}]
 states.push({...hall,honoured:true,abdicated:true,awakeBill:true})
 states.push({...hall,abdicated:true,awakeBill:true,steamer:'MINIATURE STEAMER'})
 states.push({race:'ida'},{race:'sisters',prize:true},{race:'ida',prize:true})
 for(const lina of [{},{linaAboard:true},{linaHome:true}]){
  for(const pie of [{},{pieLoaded:true},{pieSent:true}])states.push({...lina,...pie})
  states.push({...hall,...lina,boarded:true,honoured:true,abdicated:true,awakeBill:true})
 }
 for(const id of Object.keys(labels)){
  // A named encounter can share the actor's id. Keep optional replies
  // outside its numbered pages and their scene brief.
  const name=Object.hasOwn(scenes,id)?'reply-'+id:id
  const seen=new Set()
  for(const v of states){
   for(const repeat of [false,true]){
    const pages=lines(id,{...v,repeat}),key=JSON.stringify(pages)
    if(!pages.length||seen.has(key))continue
    seen.add(key)
    const state=Object.entries(v).filter(([,value])=>value!==undefined).map(([k,value])=>value===true?k:k+'='+(value||'empty'))
    const keyName=[name,...state,repeat?'repeat':'first'].join('.')
    const rows=pages.flatMap(page=>turns(id,page))
    if(rows.every(([speaker])=>speaker===id))add(keyName,id,rows.map(([,text])=>text))
    else{
     const previous=[]
     rows.forEach(([speaker,text],i)=>{
      add(keyName+'.'+(i+1),speaker,[text],previous)
      previous.push(labels[speaker]+'  '+text)
     })
    }
   }
  }
 }
 return cards
}

// Register the ordered pages the UI replay must actually show. Unplayed
// branches stay in the script inventory and never inherit these frames.
export function shipRoute(){
 const pages=(scene,room,via)=>scenes[scene].map(([id,line],index)=>({
  via:index===0?via:undefined,script:scene+'.'+(index+1),scene:rooms[room].name,speaker:labels[id],line
 }))
 return {route:'ship',leadIn:['Train journey','wreck'],pages:[
  ...pages('arrival','quay'),...pages('honour','palace','S')
 ]}
}
