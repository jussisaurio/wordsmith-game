import {createCanvas} from '@napi-rs/canvas'

export function playtestDOM(){
 const world=createCanvas(480,320)
 const controls=new Map()
 function element(textContent=''){
  return {textContent,style:{},children:[],classList:{add(){},remove(){}},animate(){},click(){this.onclick?.()},
   setAttribute(k,v){this[k]=v},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},
   open:false,showModal(){this.open=true},close(){this.open=false;this.onclose?.()}}
 }
 for(const k of ['undo','titlePassword','getCode','passwordPanel','codeForm','codeTitle','code','passwordActions','copyCode','copyLink','codeStatus','closeCode','enterCode','loadGame','gameTitle','swing','scene','pointer','guide','speech','size','rack','effects','choices','goal','reminder','promise','leads','chapter','words','reset','journal','discoveries','found','remaining','progress','emptyBook','confirm','wedding','advance','cut','cast','vows','conversation','speaker','line','outcome','next','skip','accept']){
  controls.set('#'+k,element(k))
 }
 Object.assign(world,element(),{getBoundingClientRect:()=>({width:480,height:320,left:0,top:0})})
 controls.set('#world',world)
 controls.set('#portrait',createCanvas(32,32))
 controls.set('#film',createCanvas(480,320))
 controls.get('#undo').hidden=true
 const $=q=>q==='dialog[open]'?[...controls.values()].find(e=>e.open):controls.get(q)
 const document={querySelector:$,createElement:t=>t==='canvas'?createCanvas(32,32):element()}
 const OffscreenCanvas=function(w,h){return createCanvas(w,h)}
 return {world,$,document,OffscreenCanvas}
}
