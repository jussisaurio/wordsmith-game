import {at,distance,findPath} from './town-map.js'
export const edges={W:at(0,5),E:at(14,5),N:at(7,3),S:at(7,9)}
export const approaches={W:at(1,5),E:at(13,5),N:at(7,4),S:at(7,8)}
export const entries={W:approaches.E,E:approaches.W,N:approaches.S,S:approaches.N}
export function chapterGrid(rooms,approach){
function edge(room,n){
 return Object.keys(edges).find(d=>rooms[room][d]&&n===edges[d])
}
function spot(room,n){
 const sites=rooms[room].sites
 return Object.keys(sites).find(k=>sites[k]===n)
}
function floorTile(room,n,active=()=>true){
 const site=spot(room,n)
 return Number.isInteger(n)&&n%15>=1&&n%15<=13&&n>=60&&n<135&&(!site||!active(site))&&!rooms[room].obstacles?.includes(n)
}
function route(room,start,n,active,radius=0){
 const gate=edge(room,n),site=spot(room,n)
 const free=p=>floorTile(room,p,active)
 if(!gate&&!site&&!free(n))return null
 const goal=gate?approaches[gate]:approach?.(room,site,active)??n
 const reach=gate?0:Math.max(radius,Number(!!site&&active(site)))
 return findPath(start,p=>distance(p,goal)===reach,free)
}
return {edge,spot,floorTile,route}
}
