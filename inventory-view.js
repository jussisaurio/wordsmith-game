import {thumbnail} from './pixel-icon.js'
import {pixelGrid} from './pixel-grid.js'
export function drawRack(rack,items,{paint,title,select,separate,hover}){
 const focus=document.activeElement?.key
 rack.replaceChildren()
 for(const item of items){
  const {word,id,selected,load,parts,subject}=item
  const b=document.createElement('button'),icon=document.createElement('canvas')
  b.type='button';b.setAttribute('aria-pressed',selected)
  icon.width=icon.height=32
  const source=pixelGrid(icon,{willReadFrequently:true})
  paint(source,word,load,subject)
  const small=document.createElement('canvas')
  small.width=small.height=16
  thumbnail(source,small.getContext('2d'))
  b.append(icon,small)
  if(parts){
   const text=document.createElement('strong')
   for(const segment of [word.slice(0,parts[0].length),word.slice(parts[0].length)]){
    const piece=document.createElement('i')
    piece.textContent=segment;text.append(piece)
   }
   b.setAttribute('aria-label',word)
   b.append(text)
  }else b.append(title(item))
  b.label=title(item)
  if(load?.amount){
   const label=document.createElement('span')
   label.textContent='holds '+load.material
   b.setAttribute('aria-label',word+' holds '+load.material)
   b.append(label)
  }
  b.word=word;b.key=id
  b.onclick=()=>select(id)
  b.oncontextmenu=e=>{e.preventDefault();separate(id)}
  if(hover){
   b.onpointerenter=()=>hover(item)
   b.onpointerleave=()=>hover(null)
  }
  rack.append(b)
  if(focus===id)b.focus?.({preventScroll:true})
 }
}

export function drawChoices(choices,outcomes,paint,resolve){
 choices.replaceChildren()
 for(const {key,word,load,label} of outcomes){
  const b=document.createElement('button')
  b.type='button'
  if(word){
   const icon=document.createElement('canvas')
   icon.width=icon.height=32
   paint(pixelGrid(icon),word,load)
   b.append(icon)
   b.setAttribute('aria-label',label)
   const name=document.createElement('strong')
   name.textContent=word
   if(load){
    const detail=document.createElement('small')
    detail.textContent='holds '+load.material
    name.append(detail)
   }
   b.append(name)
  }else b.textContent=key
  b.onclick=()=>resolve(key)
  choices.append(b)
 }
}

export function showReminder({goal,notes}){
 const dialog=document.querySelector('#reminder'),list=document.querySelector('#leads')
 document.querySelector('#promise').textContent=goal
 list.replaceChildren(...notes.map(note=>{
  const li=document.createElement('li')
  li.textContent=note
  return li
 }))
 list.hidden=!notes.length
 dialog.showModal()
 dialog.scrollTop=0
}
export function showJournal(title,{words,total,remaining},paint){
 const $=q=>document.querySelector(q)
 $('#chapter').textContent=title
 $('#found').textContent=words.length+(total==null?'':' of '+total)+' found'
 $('#remaining').textContent=total==null?'':remaining?remaining+' left':'Complete'
 $('#progress').hidden=total==null
 if(total!=null){$('#progress').max=total;$('#progress').value=words.length}
 $('#emptyBook').hidden=!!words.length
 const list=$('#discoveries')
 list.hidden=!words.length
 list.replaceChildren()
 for(const word of words){
  const row=document.createElement('li'),icon=document.createElement('canvas')
  icon.width=icon.height=32
  paint(pixelGrid(icon),word)
  const name=document.createElement('strong')
  name.textContent=word
  row.append(icon,name)
  list.append(row)
 }
 $('#journal').showModal()
 list.scrollTop=0
}
