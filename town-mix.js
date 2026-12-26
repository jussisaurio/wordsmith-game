// Foreground sources overlap. Release the music only after the last one ends.
export const mix={music:.12,voice:.21,effects:1.85,duck:.038}
let track,release,active=0
export function soundtrack(audio){
 track=audio
 track.volume=mix.music
}
export function foreground(source){
 if(!track)return
 active++
 clearInterval(release)
 track.volume=mix.duck
 source.addEventListener('ended',()=>{
  if(--active)return
  let step=0
  release=setInterval(()=>{
   track.volume=mix.duck+(mix.music-mix.duck)*++step/20
   if(step>=20)clearInterval(release)
  },25)
 },{once:true})
}
