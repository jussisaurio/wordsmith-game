import {no,ok} from './chapter-craft.js'
import {pack,square} from './town-world.js'
import {rooms} from './venice-map.js'
import {scenes,lastBeatStart} from './venice-lines.js'
import {lapTimes,divingBell,gilding,prize} from './venice-rules.js'
import {parse,has} from './venice-words.js'
import {speed,canLift} from './venice-physics.js'

const place=(room,id)=>square(room,rooms[room].sites[id])
const well=place('bridge','bell'),landing=place('bridge','secured')
// The animation reads the same lap times as the judge.
export function heat(s){
 const alba=s.world.at(place('baths','alba')),ida=s.world.at(place('baths','ida'))
 const time=({word})=>lapTimes[parse(word).base]/speed(word)
 const first=time(alba),second=time(ida)
 const outcome=first<second?'sisters':'ida'
 return {first,second,outcome,frozen:[alba,ida].some(i=>has(i.word,gilding))}
}
function race(s){
 const {outcome,frozen,first,second}=heat(s)
 if(frozen)return no('A gold statue can’t swim.')
 const won=outcome==='sisters',award=won&&!s.flags.prize
 const loss=first-second<.02?scenes.closeRace:scenes.ida
 const dialogue=award?scenes.sisters:won?scenes.rematch:loss
 if(award){
  const result=s.commit([[prize,pack]],'clap')
  if(!result.ok)return result
 }else s.remember()
 s.stage(award?{race:outcome,prize:true}:{race:outcome})
 return ok('','clap',{outcome,dialogue,revealAt:award?lastBeatStart(dialogue):undefined})
}

// Complete the initiating edit within its own undo record. The submerged
// exhibit can hold air as soon as the hull above the shaft has gone.
export function afterEdit(s,result){
 if(!result.ok)return result
 const bell=s.world.at(well)
 if(s.flags.clearBridge&&bell&&parse(bell.word).base===divingBell&&!has(bell.word,gilding)){
  if(s.world.apply([[bell,landing]])){
   s.stage({clearBell:true})
   result.refit=true
   result.lifter=bell.word
  }
 }
 return result
}

export function salvageVisit(s,id,item){
 if(id==='flag'&&!item)return race(s)
 if(id!=='haul'&&!(id==='porter'&&item&&canLift(item.word)))return
 if(s.flags.clearBell)return
 if(!item)return {...s.talk('porter'),...no(),strain:true}
 if(!canLift(item.word))return no()
 const result=s.ring()
 if(result.ok){
  result.lifter=item.word
  result.text=''
 }
 return result
}
