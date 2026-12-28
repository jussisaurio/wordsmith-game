import {tools} from './works-art.js'
import {progress,place,actor,dock,shore,glass,prop,ink,oak,copper,gold,ivory,red} from './venice-film-stage.js'

function table(c){
 const {r,oval}=tools(c)
 for(const x of [68,162])r(x,114,10,37,ink)
 oval(120,116,72,17,ink);oval(120,112,71,16,oak)
 oval(120,109,70,15,copper)
}

function tile(c,x,y,flip){
 const {r}=tools(c)
 place(c,x,y,1,0,()=>{
  c.scale(Math.max(.04,Math.abs(1-flip*2)),1)
  r(-7,-12,15,28,ink);r(-6,-11,13,24,flip<.5?red:ivory)
  if(flip<.5){
   r(-4,-9,9,20,gold);r(-3,-8,7,18,red)
   return
  }
  r(-5,0,11,1,ink)
  for(const a of [-4,2])for(const b of [-10,-7,-4,2,5,8])r(a,b,2,2,ink)
 })
}

// Cut the pastry vertically. Both windows and the crust belong to the same pie.
function lunch(c,t,shared,tiny,x,y){
 const {r}=tools(c)
 const split=shared?progress(t,.24,.46):0
 const bite=progress(t,.92,.51)
 const size=tiny?23:63
 prop(c,'DISH',t,x,y-size*.17,size)
 if(bite===1)return
 for(const d of [-1,1]){
  const target=shared?120+d*42:157
  const u=x+d*split*6
  place(c,u+(target-u)*bite,y-(size*.24)-(y-size*.24-66)*bite-10*Math.sin(Math.PI*bite),1-.91*bite,0,()=>{
   c.beginPath();c.rect(d<0?-size:0,-size,size,size*2);c.clip()
   prop(c,'PIE',t,0,0,size)
  })
 }
 if(split>0&&split<1)r(x-1,y-size*.72,2,size*.72*split,ivory)
}

export function parcel(c,t,state,crossing){
 if(t<1.6)return crossing(c,t,false,false,{parcel:true})
 if(t>=4.9)return crossing(c,t-4.9,false,true,{parcel:true,returning:true})
 const shared=state.linaHome
 const tip=progress(t,1.8,.65),pour=progress(t,2.24,.54)
 shore(c,t,true)
 dock(c,0,137)
 actor(c,'keeper',t,162,117,90,.22*Math.sin(Math.PI*progress(t,3.8,.7)))
 if(shared)actor(c,'lina',t,79,117,90)
 table(c)
 place(c,23-88*pour,60,.93,.53*tip,()=>{
  glass(c,progress(t,1.6,.33))
  if(pour<.05)prop(c,'PIE DISH',t,36*tip,0,27)
 })
 if(pour>=.05&&pour<1)prop(c,'PIE DISH',t,60+60*pour,75+26*pour,27)
 if(pour===1&&t<=4.28)lunch(c,t-2.78,shared,true,120,110)
 if(t>4.28)prop(c,'DISH',t,120-160*progress(t,4.28,.6),106,23)
}

export function reunion(c,t,state){
 const {r,line,oval}=tools(c)
 shore(c,t,true)
 dock(c,0,126)
 if(state.linaAboard&&t<2.1){
  const run=progress(t,.03,1.12),hug=progress(t,1.1,.23)
  for(let i=0;i<5;i++){
   r(33+13*i,89+i*8,18,38-i*8,ink)
   r(33+13*i,89+i*8,18,3,gold)
  }
  const jump=6*Math.abs(Math.sin(run*5*Math.PI))
  actor(c,'keeper',t,43+65*run,90+38*run-jump,48+26*run,.22-.04*hug)
  actor(c,'lina',t,224-76*run,128-jump,74,-.18*run)
  r(226-53*run,107,21,19,ink);r(228-53*run,109,17,15,oak)
  r(235-53*run,108,3,17,gold)
  for(const d of [-1,1]){
   line(128+d*28,100,128+d*(22-29*hug),91,7,d>0?red:ink)
   oval(128+d*(22-29*hug),91,4,4,gold)
  }
  if(t>1.3){
   const fall=progress(t,1.3,.52)
   tile(c,103-22*fall,83+55*fall*fall-5*Math.sin(Math.PI*fall),1)
  }
  return
 }
 const turn=state.linaAboard?progress(t,2.58,.44):progress(t,.2,.57)
 actor(c,'keeper',t,163,116,92,.14*Math.sin(Math.PI*turn))
 actor(c,'lina',t,79,116,92,-.09*turn)
 table(c)
 const clear=state.pieLoaded?progress(t,3.06,.39):0
 for(let i=0;i<4;i++)place(c,73+i*19-40*clear,118,.61,Math.PI/2,()=>tile(c,0,0,0))
 const move=state.linaAboard?0:progress(t,.44,1.21)
 tile(c,141+24*clear-20*move,101-11*Math.sin(Math.PI*turn),turn)
 if(clear)lunch(c,t-3.34,true,false,120,116+87*(1-clear))
}
