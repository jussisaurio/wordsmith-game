// The same mono instrument rack renders into Web Audio and offline previews.
export const sampleRate=24000
const tau=2*Math.PI
export const hz=midi=>440*2**((midi-69)/12)

export function renderInto(data,compose,{loop=false,random=Math.random}={}){
 function layer(start,length,sample){
  const at=Math.round(sampleRate*start),n=Math.round(sampleRate*length)
  const count=loop?n:Math.min(n,data.length-at)
  for(let i=0;i<count;i++)data[(at+i)%data.length]+=sample(i/sampleRate,i/n)
 }
 function strike(start,hz,length,level,partial=2.01){
  layer(start,length,(t,u)=>{
   const a=t*hz*Math.PI*2
   return level*Math.min(1,t*180)*(1-u)**3*(Math.sin(a)+.32*(1-u)**2*Math.sin(a*partial))
  })
 }
 function snap(start,level,length){
  let low=0
  layer(start,length,(_,u)=>{
   const x=random()*2-1
   low+=.35*(x-low)
   return level*(x-low)*(1-u)**4
  })
 }
 function tone(at,length,hz,level,end=hz,attack=.014){
  layer(at,length,(t,u)=>level*Math.min(1,t/attack)*(1-u)**2*Math.sin(tau*t*(hz+(end-hz)*u/2)))
 }
 // Two low passes give the surge a body under the hiss of the spray.
 function wash(at,length,level,cutoff,attack){
  let low=0,body=0
  layer(at,length,(t,u)=>{
   low+=cutoff*(2*random()-1-low)
   body+=.045*(low-body)
   return (low+body)*level*Math.min(1,t/attack)*(1-u)
  })
 }
 compose({strike,snap,tone,wash,layer})
}

export function synthBuffer(context,seconds,compose,options){
 const buffer=context.createBuffer(1,Math.ceil(seconds*sampleRate),sampleRate)
 renderInto(buffer.getChannelData(0),compose,options)
 return buffer
}
