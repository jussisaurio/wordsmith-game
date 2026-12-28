export function scenePreview(panel,body){
 let data,current
 fetch('/api/context').then(response=>response.ok?response.json():null).then(index=>{
  data=index
  if(current)show(...current)
 }).catch(()=>{panel.hidden=true})
 function show(hash,line,unchanged){
  current=[hash,line,unchanged]
  const entry=data?.entries?.[hash]
  const available=unchanged&&entry&&entry.id===line.id&&entry.text===line.text
  panel.hidden=!available
  if(!available)return
  body.replaceChildren()
  // Keep the side panel light when cycling through conversations.
  const build=()=>{
   if(!panel.open||body.childElementCount)return
   const route=entry.route??'town'
   const frames=entry.route?data.timelines[route].slice(0,entry.end+1):
    entry.frames.map(id=>({file:id+'.png',action:entry.action}))
   const image=document.createElement('img'),description=document.createElement('p')
   const slider=document.createElement('input')
   slider.type='range'
   slider.setAttribute('aria-label','Scene frame')
   slider.min=0
   slider.max=frames.length-1
   slider.value=slider.max
   const actions=document.createElement('div')
   actions.className='bar'
   function display(index){
    const frame=frames[index]
    slider.value=index
    image.src='/api/frame/'+route+'/'+frame.file
    image.alt=frame.line||frame.scene||'Game screenshot'
    description.textContent=[(index+1)+' / '+frames.length,frame.scene,frame.action].filter(Boolean).join(' · ')
    prev.disabled=index===0
    next.disabled=index===frames.length-1
   }
   function button(text,move){
    const button=document.createElement('button')
    button.textContent=text
    button.onclick=()=>display(move(+slider.value))
    actions.append(button)
    return button
   }
   const prev=button('←',i=>i-1)
   button('Before',()=>Math.max(0,frames.findLastIndex(f=>f.action&&f.scene)))
   button('Line',()=>frames.length-1)
   const next=button('→',i=>i+1)
   slider.oninput=()=>display(+slider.value)
   body.append(image)
   if(frames.length>1)body.append(slider,actions)
   body.append(description)
   display(frames.length-1)
  }
  panel.ontoggle=build
  build()
 }
 return {show}
}
