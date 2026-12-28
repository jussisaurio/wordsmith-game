import {pack} from './town-world.js'
import {bearing,repairSteps} from './venice-rules.js'
import {ok} from './chapter-craft.js'
import {parse} from './venice-words.js'
import {scale} from './venice-physics.js'
import {scenes} from './venice-lines.js'

const say=dialogue=>ok('',null,{dialogue})
const movie=film=>ok('',null,{film})
function sequence(s,...beats){
 const [first,...rest]=beats.filter(Boolean)
 s.queue.push(...rest)
 return first
}

function perform(s,step,item){
 const edits=[]
 if(item)edits.push([item,null])
 if(step.output)edits.push([step.output,pack])
 const result=s.commit(edits,step.output?'take':'install',step.output)
 if(!result.ok)return result
 s.stage({[step.flag]:true})
 switch(step.flag){
  case 'traced':return {...result,dialogue:scenes.damage,inspection:{drawing:true}}
  case 'cut':return sequence(s,{...result,dialogue:[...scenes.showPrint,...scenes.tinoLooks,...scenes.tinoRing]},movie('cutRing'),say(scenes.localRing))
  case 'ring':return sequence(s,{...result,film:step.film},say(scenes.postRing))
  case 'repaired':return sequence(s,{...result,film:step.film},say(scenes.fitted))
 }
}

function consult(s,actor,local){
 const v=s.v,story=[]
 const first=!v['talk-'+actor]
 if(first&&!v.landed)story.push(...s.talk(actor).dialogue)
 if(!v.askedRepair||first)story.push(...(v.landed?scenes.askPier:scenes.askBelow))
 s.stage({askedRepair:true,['talk-'+actor]:true})
 if(actor==='keeper')return say([...story,...(v.cut?scenes.tinoWait:scenes.measure)])
 if(!local)return say([...story,...scenes.goLook])
 if(v.ring)return say([...story,...scenes.linaWait])
 if(v.cut)return say([...story,...scenes.sendPrint])
 if(!story.length)return say(scenes.linaRing)
 return sequence(s,story.length&&say(story),{...say([...scenes.linaLooks,...scenes.linaRing]),inspection:{actor,drawing:false}})
}

export function repairVisit(s,id,item){
 const v=s.v,actor=s.actor(id)
 if(id==='skipper'&&v.landed){
  if(!v.repaired)return say(v.ring?scenes.waiting:scenes.stalled)
  return sequence(s,movie('ending'),say(scenes.ending),ok('',null,{end:true,backdrop:'ending'}))
 }
 if(id==='cutter')return say(v.cut?scenes.ringCut:scenes.cutter)
 const shaft=id==='shaft'||id==='landing'&&v.landed&&!!item
 if(!shaft&&actor!=='lina'&&actor!=='keeper')return
 if(v.repaired)return shaft?say(scenes.turning):undefined
 const local=shaft||v.landed||s.room==='quay'
 if(local&&scale(v.steamer)!==1)return say(scenes.smallShaft)
 const step=repairSteps.find(job=>!v[job.flag])
 const target=shaft?'shaft':actor
 if(step.target===target&&item?.word===step.input&&(local||target==='keeper'))
  return perform(s,step,item)

 if(!item&&!shaft)return consult(s,actor,local)
 const base=parse(item?.word).base
 if(base===bearing.metal)return say(scenes.stock)
 if(base===bearing.rollers&&item.word!==bearing.parts)return say(scenes.badBalls)
 if(actor==='keeper')return say(v.cut?scenes.tinoWait:scenes.measure)
 if(actor==='lina'&&!local)return say(scenes.apart)
 if(v.ring){
  if(item?.word===bearing.parts)return say(v.linaAboard||!!v.linaHome!==!!v.landed?scenes.apart:scenes.groove)
  return say(scenes.groove)
 }
 if(v.cut)return say(scenes.sendPrint)
 if(actor==='lina')return say(scenes.linaRing)
 return {...say(v.traced?scenes.damage:scenes.damage.slice(0,1)),inspection:{drawing:v.traced}}
}
