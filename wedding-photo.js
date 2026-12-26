// A hand-tinted instant print. Draw on a 240 × 160 grid, including the diagonals.
const ink='#201b31',plum='#493047',slate='#405069',blue='#899cb4',silver='#c4d6db',
 white='#fffbec',cream='#fff0bb',gold='#ffd063',wine='#902f42',red='#df453e',peach='#ff9480'

export function drawPhoto(c,progress,changed=true,trapped=false){
 c.save()
 c.scale(2,2)
 const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const oval=(x,y,a,b,k)=>{
  for(let i=-b;i<=b;i++){
   const w=Math.round(a*Math.sqrt(1-i*i/(b+.35)**2))
   r(x-w,y+i,2*w+1,1,k)
  }
 }
 const poly=(k,...pts)=>{
  const ys=pts.map(p=>p[1])
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   const xs=[]
   pts.forEach(([x1,y1],i)=>{
    const [x2,y2]=pts[(i+1)%pts.length]
    if((y1<=y)!==(y2<=y))xs.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)))
   })
   xs.sort((a,b)=>a-b)
   for(let i=0;i<xs.length;i+=2)r(xs[i],y,xs[i+1]-xs[i],1,k)
  }
 }
 const glint=(x,y,s)=>{
  r(x-s,y,s*2+1,1,white);r(x,y-s,1,s*2+1,white)
  if(s>2)r(x-1,y-1,3,3,white)
 }
 const rose=(x,y)=>{
  oval(x,y,5,4,wine);oval(x-1,y-1,4,3,red)
  r(x-3,y-3,4,2,peach);r(x-2,y,4,2,wine);r(x,y-1,2,2,gold)
 }
 r(0,0,240,160,'#19152b')
 r(19,9,206,149,'#0c0a19');r(17,5,206,149,'#c39673');r(17,5,206,147,'#f8e4bd')
 r(18,6,204,145,'#fff5d5');r(23,11,194,132,plum)
 c.save()
 c.beginPath();c.rect(24,12,192,130);c.clip()
 // Evening over the bay, lanterns strung along the shore.
 r(24,12,192,130,'#34516a')
 for(const [y,k] of [[35,'#527986'],[56,'#84abad'],[70,'#ffb779'],[81,cream],[85,'#37858a'],[104,'#1c575f']])r(24,y,192,142-y,k)
 for(let i=0;i<40;i++)r(24+i*29%192,86+i*7%25,3+i%11,1,i%3?'#7fc4af':'#e9d39b')
 for(let x=24;x<217;x++){
  const y=29-Math.round((x-120)**2/520)
  r(x,y,1,1,ink)
  if(x%16===0){
   r(x,y,1,4,plum)
   oval(x,y+5,5,5,'#e5946350');oval(x,y+5,2,2,gold);r(x-1,y+4,2,2,white)
  }
 }
 for(const x of [25,215])for(let i=0;i<18;i++){
  const u=x+(x===25?1:-1)*(i*13%26),v=116+i*7%31
  oval(u,v,8,7,i%2?'#16414a':'#28605c')
  if(i%3===0)oval(u,v,2,2,gold)
 }
 // Shoulders, dress, jacket.
 oval(92,88,41,60,slate);oval(92,88,39,59,silver)
 oval(93,92,34,53,blue)
 for(const x of [55,60,65])for(let y=70;y<121;y+=7)r(x,y+x%8,2,2,white)
 if(changed){
  // The groom's red tie stays at the same height on the broom handle.
  for(let y=21;y<=110;y++){
   const x=171-Math.round((y-21)*.18)
   r(x-5,y,11,1,ink);r(x-3,y,7,1,'#89402e')
   r(x-3,y,5,1,'#c07638');r(x-2,y,1,1,gold)
  }
  oval(171,21,5,4,ink);oval(171,21,3,2,'#d58b42')
  for(let y=95;y<=141;y++){
   const w=Math.min(32,10+Math.floor((y-95)*.55))
   const x=158-Math.round((y-95)*.13)
   r(x-w,y,w*2+1,1,ink);r(x-w+2,y,2*w-3,1,'#b06029')
   for(let i=-6;i<=6;i++){
    const u=x+Math.round(i*(w-3)/6.5)
    r(u-1,y,2,1,i%3?gold:cream)
    if(i>2)r(u,y,1,1,'#df8b36')
   }
  }
  r(140,106,35,7,ink);r(141,107,33,4,wine);r(142,107,31,2,red)
  for(const x of [142,169]){
   oval(x,91,12,10,ink);oval(x,91,10,8,wine);oval(x-1,89,9,5,red)
   r(x-6,85,7,2,peach)
  }
  oval(156,91,7,7,ink);oval(156,91,5,5,red);r(153,88,5,2,peach)
 }else{
 oval(154,141,49,56,ink);oval(154,140,47,53,'#304361')
 oval(154,116,43,29,'#527291');oval(152,124,44,32,'#304361')
 poly(ink,[118,106],[135,86],[169,85],[186,103],[178,104],[183,109],[151,150],[126,109],[130,106])
 poly(slate,[120,104],[135,89],[151,145],[127,109],[134,105])
 poly(slate,[183,102],[170,88],[152,145],[180,109],[174,103])
 poly(silver,[132,84],[170,82],[153,136])
 poly(white,[136,87],[166,89],[154,127])
 for(const y of [114,122])oval(153,y,1,1,plum)
 for(const s of [-1,1]){
  const x=152+s*7
  oval(x,102,6,6,ink);oval(x,102,5,5,wine);r(x-3,98,6,2,red)
 }
 oval(152,102,4,4,wine);r(150,99,5,4,red);r(150,99,3,1,peach)
 poly('#50c599',[183,109],[192,104],[187,111],[185,118])
 rose(182,108)
 }
 oval(92,142,48,50,ink);oval(92,142,46,48,silver)
 oval(92,143,41,46,white);oval(92,101,15,10,'#f3965e')
 for(const x of [61,123]){
  oval(x,120,14,18,slate);oval(x,119,13,16,silver)
  oval(x-2,116,11,13,white)
 }
 for(let i=-6;i<=6;i++)oval(92+i*3,113-Math.round(i*i/3),1,1,gold)
 // The couple lean close for the shutter.
 function portrait(x,y,pip){
  c.save();c.translate(x,y)
  const [shadow,skin,light,dark,hair,shine]=pip
   ?['#bd6050','#f3965e','#ffd18b','#803d2e','#b96132','#dc8738']
   :['#693130','#9e503d','#d28251',ink,'#363048','#605173']
  oval(0,-4,33,34,ink);oval(0,-4,31,32,dark)
  if(!pip){
   poly(ink,[-31,-17],[-36,-30],[-24,-27],[-25,-35],[-5,-33],[10,-40],[8,-35],[26,-34],[24,-25])
  }
  for(const s of [-1,1]){
   oval(s*26,6,6,8,ink);oval(s*26,6,5,6,skin);oval(s*26,7,3,3,shadow)
   if(pip){oval(s*28,14,3,4,plum);oval(s*28,14,2,3,gold);r(s*28-1,12,2,2,white)}
  }
  oval(0,3,26,30,ink);oval(0,3,25,28,shadow);oval(-1,2,24,27,skin);oval(-2,1,22,25,light)
  oval(0,-21,28,11,hair)
  poly(dark,[-27,-20],[14,-22],[0,-12],[-10,-7],[-24,-3],[-25,3])
  poly(hair,[-28,-22],[15,-24],[0,-15],[-11,-10],[-24,-6],[-25,0])
  poly(shine,[-24,-24],[-11,-29],[8,-28],[-4,-23],[-20,-19])
  poly(dark,[11,-20],[25,-16],[27,2],[20,-8])
  if(trapped&&!pip){
   for(const s of [-1,1]){
    const u=s*12
    oval(u,3,6,7,white);oval(u,3,3,5,ink);r(u-2,0,2,2,white)
    for(let i=0;i<5;i++)r(u-5+2*i,-10+s*(i-2),3,2,ink)
   }
   oval(0,19,6,8,ink);r(-4,13,9,2,white);r(-3,24,7,2,peach)
   c.restore();return
  }
  for(const s of [-1,1]){
   const u=s*12
   r(u-5,-6,9,2,dark);r(u-3,-7,5,1,dark)
   oval(u,4,3,5,ink);r(u-2,0,3,3,white)
   if(pip)r(u+s*4-1,0,3,2,ink)
   oval(s*17,12,4,2,pip?peach:'#bb6145')
   if(pip)r(s*15,11,1,1,cream)
  }
  r(-2,10,5,2,skin)
  poly(pip?wine:plum,[-8,15],[0,16],[9,15],[6,20],[3,22],[-3,22],[-6,20])
  r(-6,16,13,2,white);r(-3,20,7,2,peach)
  if(pip){
   oval(0,-31,23,9,blue);oval(0,-33,22,8,white)
   r(-21,-32,43,6,silver);r(-19,-31,38,2,white)
   for(let i=-5;i<=5;i++)oval(i*4,-26+Math.round(i*i/6),1,1,white)
   for(const s of [-1,1]){rose(s*24,-22);rose(s*27,-15)}
  }
  c.restore()
 }
 if(!changed)portrait(154,57,false)
 if(!trapped)portrait(92,65,true)
 oval(92,121,29,13,'#153c43')
 for(let i=-3;i<=3;i++){
  const x=92+8*i,y=109+Math.abs(i)*3
  poly('#147059',[x-6,y-7],[x+5,y-3],[94,140],[90,140])
  rose(x,y);rose(x+2,y+7)
 }
 for(const x of [75,86,97,108])rose(x,125)
 oval(92,139,15,7,wine);oval(85,136,6,4,red);oval(100,136,6,4,red)
 r(81,134,6,1,peach);r(97,134,6,1,peach);oval(92,138,4,4,wine);r(90,135,5,4,red)
 c.restore()
 const p=Math.min(1,Math.max(0,progress))
 c.globalAlpha=1-p*p*(3-2*p)
 r(24,12,192,130,'#fff5d5')
 c.restore()
}
