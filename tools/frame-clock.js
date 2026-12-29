// Scripted inputs land on exact millisecond boundaries. Within each
// interval, optionally drop a deterministic series of display frames.
// Carry the pattern across commands, including short 100 ms film samples.
export function frameClock(fps,uneven=false){
 if(!Number.isInteger(fps)||fps<10||fps>240)throw Error('Use an integer frame rate between 10 and 240')
 let frames=0
 return function* deadlines(duration){
  if(!Number.isFinite(duration)||duration<0)throw Error('Invalid simulation duration')
  let slot=0
  while(duration>0){
   frames++
   const stride=!uneven?1:frames%83===0?8:frames%19===0?4:frames%7===0?2:1
   slot+=stride
   if(slot*1000>=duration*fps){
    yield duration
    return
   }
   yield slot*1000/fps
  }
 }
}
