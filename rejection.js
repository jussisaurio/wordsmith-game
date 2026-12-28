// A failed interaction should still register with sound off.
export function recoil(rack,reduced){
 const frames=reduced?[{backgroundColor:'#ff9877'},{backgroundColor:'transparent'}]:
  [{transform:'translateX(3px)'},{transform:'translateX(-3px)'},{transform:'none'}]
 rack.animate(frames,reduced?{duration:320}:{duration:110,iterations:2})
}
export function drawRebuff(c,[a,b],elapsed,reduced){
 if(elapsed>=.32)return
 const u=elapsed/.32
 const x=reduced?a:a+Math.round(4*Math.sin(u*4*Math.PI)*(1-u))
 c.fillStyle='#ff9877'
 for(const i of [-1,1])for(const j of [-1,1]){
  c.fillRect(x+14*i,b+14*j,-6*i,-2*j)
  c.fillRect(x+14*i,b+14*j,-2*i,-6*j)
 }
}
