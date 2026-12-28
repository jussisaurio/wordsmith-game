// Passwords stay in the URL fragment so copying a link needs no server storage.
export function passwordFromLink(link){
 if(!link.includes('#'))return null
 const fragment=link.slice(link.indexOf('#')+1)
 return new URLSearchParams(fragment).get('password')
}
export function venicePreview(query){
 const state=query.get('state')??''
 return query.get('venice')==='1'||['ship','venice'].includes(state.toLowerCase())||state.startsWith('V1.')
}
export function shareLink(code,url){
 const link=new URL(url)
 link.search=venicePreview(link.searchParams)||code.startsWith('V1.')?'?venice=1':''
 link.hash=new URLSearchParams({password:code})
 return link.href
}
export function readEntry(value){
 const input=value.trim()
 return (input.includes('#')?passwordFromLink(input)??'':input).replace(/\s/g,'')
}

export function passwordPanel({save,load}){
 const el=id=>document.querySelector('#'+id)
 const panel=el('passwordPanel'),code=el('code'),status=el('codeStatus')
 let saved
 function show(entering,message=''){
  el('codeTitle').textContent=entering?'Enter password':'Your password'
  el('passwordActions').hidden=entering
  el('loadGame').hidden=!entering
  el('enterCode').hidden=entering
  code.readOnly=!entering
  if(!entering)saved=save()
  code.value=entering?'':saved
  code.placeholder=entering?'Password or game link':''
  status.textContent=message
  if(!panel.open)panel.showModal()
  code.focus?.()
  code.select?.()
 }
 async function copy(link){
  const value=link?shareLink(saved,location.href):saved
  try{
   await navigator.clipboard.writeText(value)
   code.value=saved
   status.textContent=link?'Link copied.':'Password copied.'
  }catch{
   code.value=value
   code.select()
   status.textContent='Select and copy the highlighted text.'
  }
 }
 el('copyCode').onclick=()=>copy(false)
 el('copyLink').onclick=()=>copy(true)
 el('getCode').onclick=()=>show(false)
 el('enterCode').onclick=el('titlePassword').onclick=()=>show(true)
 el('closeCode').onclick=()=>panel.close()
 code.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&!code.readOnly){
   e.preventDefault()
   el('codeForm').requestSubmit()
  }
 }
 code.oninput=()=>{status.textContent=''}
 el('codeForm').onsubmit=event=>{
  event.preventDefault()
  if(code.readOnly)return
  const input=readEntry(code.value)
  if(!input||!load(input)){
   status.textContent='That password didn’t work. Check it and try again.'
   code.focus?.()
   return
  }
  panel.close()
 }
 return {invalid:()=>show(true,'That game link didn’t work. Try another password.')}
}
