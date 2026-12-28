import {pixelGrid} from './pixel-grid.js'
import {drawWord} from './town-art.js'
import {inColour,silverRoom} from './rail-story.js'
import {monochrome} from './monochrome.js'

// Items keep their exposure when they move between scenery, the pack,
// gesture previews and animations. Desaturate before scaling or rotating.
let source,silver
export function drawItem(c,s,word,t=0,load=null,motion,subject){
 if(!silverRoom(s.room)||inColour(s,{word,subject})){
  return drawWord(c,word,t,load,motion,subject)
 }
 source??=pixelGrid(new OffscreenCanvas(64,64))
 silver??=pixelGrid(new OffscreenCanvas(64,64))
 source.clearRect(0,0,64,64)
 source.save()
 source.translate(16,16)
 drawWord(source,word,t,load,motion,subject)
 source.restore()
 silver.save()
 silver.globalCompositeOperation='copy'
 silver.drawImage(source.canvas,0,0)
 silver.globalCompositeOperation='source-over'
 monochrome(silver)
 // Restore the sprite silhouette without desaturating anything behind it.
 silver.globalCompositeOperation='destination-in'
 silver.drawImage(source.canvas,0,0)
 silver.restore()
 c.drawImage(silver.canvas,-16,-16)
}
