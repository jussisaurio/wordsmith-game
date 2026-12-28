import {rooms} from '../venice-map.js'

// Isolated fixtures use the same pickup, synonym and split operations as play.
export function takeQuick(s){
 s.travel('glassworks',67)
 const n=rooms.glassworks.sites.amalgam
 const source=s.tile(n)
 if(source.word==='MERCURY THERMOMETER'){
  s.splitAt(n)
  s.travel('lair',88)
  s.visit(rooms.lair.sites.saurus,s.world.held('MERCURY'))
 }else s.take(source) // Older passwords may already contain the alternative name.
 if(!s.split(s.world.held('QUICKSILVER')).ok)throw Error('Missing quicksilver')
}
export function takeDiving(s){
 s.travel('baths',88)
 s.visit(rooms.baths.sites.board)
 s.travel('lair',88)
 s.visit(rooms.lair.sites.saurus,s.world.held('SPRINGBOARD'))
 if(!s.split(s.world.held('DIVING BOARD')).ok)throw Error('Missing diving board')
}
