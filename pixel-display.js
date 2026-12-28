// Pick a whole number of physical pixels per texel. The slot is measured
// in CSS pixels. A sub-native display has to shrink to show the full board.
export function rasterFit({width,left,top},native,density){
 const available=Math.round(width*density)
 const scale=available<native?width/native:Math.floor(available/native)/density
 const snap=n=>Math.round(n*density)/density-Math.round(n)
 return {scale,x:snap(left),y:snap(top)}
}

// Use a full tile on dense displays and a half tile when one world
// pixel already spans multiple CSS pixels. Both have the board's pitch.
export function rackFit(scale,density){
 const pitch=Math.max(1/density,scale)
 const small=pitch>1.25
 return {small,width:pitch*(small?16:32)}
}

export function watchPixelDensity(view,root,...canvases){
 if(!root)return
 // Let CSS reserve space, but scale the native canvas in one compositor
 // pass. Resizing its layout box first can round 213⅓ CSS pixels to 213
 // before applying a 3x screen density, losing a whole physical row.
 function fit(){
  for(const canvas of canvases){
   const slot=canvas.parentElement.getBoundingClientRect()
   if(!slot.width)continue
   const {x,y,scale}=rasterFit(slot,canvas.width,view.devicePixelRatio)
   if(canvas===canvases[0]){
    const {small,width}=rackFit(scale,view.devicePixelRatio)
    root.style.setProperty('--icon-width',width+'px')
    root.style.setProperty('--tile',small?'none':'block')
    root.style.setProperty('--mini',small?'block':'none')
   }
   // Layout rounds the layer origin before compositing. Start at an
   // integral CSS position so that only the device correction is fractional.
   canvas.style.left=Math.round(slot.left)-slot.left+'px'
   canvas.style.top=Math.round(slot.top)-slot.top+'px'
   canvas.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
  }
 }
 function measure(){
  const density=view.devicePixelRatio
  root.style.setProperty('--raster',canvases[0].width/density+'px')
  root.style.setProperty('--sprite',32/density+'px')
  fit()
  view.matchMedia('(resolution: '+density+'dppx)').addEventListener('change',measure,{once:true})
 }
 measure()
 const observer=new view.ResizeObserver(fit)
 for(const canvas of canvases)observer.observe(canvas.parentElement)
 observer.observe(root.querySelector('main'))
 observer.observe(root.querySelector('#wedding'))
 view.addEventListener('resize',fit)
}
