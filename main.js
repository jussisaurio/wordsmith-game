if(new URLSearchParams(location.search).has('listen')){
 const recording=document.getElementById('soundtrack').getAttribute('src')
 document.body.textContent='Loading Sound Room…'
 try{
  const {jukebox}=await import('./studio/jukebox.js')
  document.body.replaceChildren()
  jukebox(recording)
 }catch(error){
  const root=document.body.shadowRoot??document.body
  root.textContent='Could not open Sound Room. '+error.message
  console.error(error)
 }
}else{
 await import('./town.js')
}
