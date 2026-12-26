// Pick a local English voice. The label changes, the pronunciation doesn't.
let active
export function stopAnnouncement(){
 if(active)globalThis.speechSynthesis?.cancel()
 active=null
}
export function announce(word,foley){
 stopAnnouncement()
 const speech=globalThis.speechSynthesis
 const voice=speech?.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang))
 if(!voice||!globalThis.SpeechSynthesisUtterance){
  if(word==='QUAY'||word==='KEY')foley.play('kee')
  return
 }
 const sound=({QUAY:'key',FLOUR:'flower'})[word]||word.toLowerCase()
 const line=new SpeechSynthesisUtterance(sound)
 line.voice=voice;line.lang=voice.lang;line.rate=.91;line.pitch=.84;line.volume=.84
 line.onend=line.onerror=()=>{if(active===line)active=null}
 active=line
 speech.speak(line)
}
