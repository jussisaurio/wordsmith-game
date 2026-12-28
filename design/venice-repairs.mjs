import {venice} from './venice.js'
import {storyboard,auditBoard,assertRequired} from './storyboard.js'
// Abstract routes collapse reversible word edits and recovering dropped items.
const initial={...venice.initial,steel:'rail',balls:'stove',bearing:'broken'}
const cards=venice.cards.filter(c=>c.id!=='F4').map(c=>({...c,needs:{...c.needs},changes:{...c.changes}}))
for(const c of cards){

 if(c.id==='F6')delete c.changes.pie
}
function add(id,needs,changes){cards.push({id,needs,changes})}
const onFoot={party:'city|light|pier',ship:'quay|outside'}
add('scour',{party:'city',ship:'quay',steel:'rail'},{steel:'pad'})
add('scourAfter',{party:'pier',steel:'rail'},{steel:'pad'})
add('parcel',{party:'city',pie:'delivered',balls:'stove',lina:'quay'},{balls:'meal'})
add('serve',{party:'light|pier',balls:'stove'},{balls:'meal'})
add('splitSteel',{...onFoot,steel:'pad'},{steel:'steel'})
add('splitMeal',{...onFoot,balls:'meal'},{balls:'balls'})
add('join',{...onFoot,steel:'steel',balls:'balls'},{steel:'joined',balls:'joined'})
add('separate',{...onFoot,steel:'joined',balls:'joined'},{steel:'steel',balls:'balls'})
add('measure',{party:'city|pier',bearing:'broken'},{bearing:'traced'})
add('machine',{party:'light|pier',bearing:'traced'},{bearing:'cut'})
add('install',{party:'city|pier',bearing:'cut'},{bearing:'ring'})
add('invite',{party:'light',lina:'light'},{party:'city',lina:'quay'})
add('fitBelow',{party:'city',ship:'quay',lina:'quay',bearing:'ring',steel:'joined',balls:'joined'},{bearing:'fitted',steel:'installed',balls:'installed'})
add('restore',{party:'outer',ship:'outside',miniature:'ship'},{party:'pier',miniature:'pack'})
add('backDown',{party:'pier'},{party:'errand'})
add('backUp',{party:'errand'},{party:'pier'})
add('fitAbove',{party:'pier',bearing:'ring',steel:'joined',balls:'joined'},{bearing:'fitted',steel:'installed',balls:'installed'})
add('depart',{party:'pier',bearing:'fitted'},{party:'sea'})
const validate=s=>{
 if(s.party==='sea'&&!(s.lina==='light'&&s.bearing==='fitted'&&s.bear==='aboard'&&s.ship==='outside'))throw Error('crew')
 if(s.bearing==='fitted'&&(s.steel!=='installed'||s.balls!=='installed'))throw Error('materials')
}
const board=storyboard(initial,cards,validate,s=>s.party==='sea')
console.log(auditBoard(board))
assertRequired(board,{Tino:['machine'],Lina:['fitBelow','fitAbove'],measurement:['measure'],mounting:['install'],crafting:['join']})
