// Use a local English voice when available.
let active
export function stopAnnouncement(){
 if(active)globalThis.speechSynthesis?.cancel()
 active=null
}
export function announce(word){
 stopAnnouncement()
 const speech=globalThis.speechSynthesis
 const voice=speech?.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang))
 if(!voice||!globalThis.SpeechSynthesisUtterance)return
 const sound=word.toLowerCase()
 const line=new SpeechSynthesisUtterance(sound)
 line.voice=voice;line.lang=voice.lang;line.rate=.91;line.pitch=.84;line.volume=.84
 line.onend=line.onerror=()=>{if(active===line)active=null}
 active=line
 speech.speak(line)
}
