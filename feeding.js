// Seconds from the toss. Sound and sprite poses share the same bite times.
export const meal={bites:[.26,.51,.76],gulp:.96,burp:1.13,spit:1.39,end:1.78}
export function feedingPose(t){
 const {bites,gulp,burp,spit}=meal
 const wave=(start,duration)=>Math.sin(Math.PI*Math.min(1,Math.max(0,(t-start)/duration)))
 const chew=bites.reduce((v,b)=>v+wave(b-.17,.17),0)
 const gulping=wave(gulp-.13,.26),belch=wave(burp,spit-burp+.12)
 return {jaw:Math.round(4*chew+6*belch),lift:Math.round(2*chew+4*gulping+3*belch),puff:Math.round(3*gulping+2*belch)}
}
