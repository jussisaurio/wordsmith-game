// Reviewed design notes shared by both spoiler reports. Route coverage lives
// in solution-coverage.test.js, town-paths.js and combinations-play.test.js.
import {has,props} from '../town-catalog.js'
import {fixtures,kitchen} from '../town-rules.js'

const list=items=>new Intl.ListFormat('en',{type:'disjunction'}).format(items)
export function solutionGuide({words,pairs}){
 const tagged=tag=>words.filter(w=>has(w,tag))
 const together=(a,b)=>pairs.has(a+'|'+b)
 const blooms=tagged(fixtures.hive.lure)
 const initial=blooms.filter(w=>together(w,'HONEYCOMB'))
 const later=blooms.filter(w=>!initial.includes(w))
 const scents=tagged(fixtures.bed.lure)
 const snacks=words.filter(w=>!scents.includes(w)&&fixtures.bed.sniff.some(tag=>has(w,tag)))
 const baking=tagged(kitchen.cookware).filter(w=>together(w,kitchen.input))
 const ignition=tagged('ignition').filter(w=>together(w,'WOOD'))
 const combined=tagged('ignition').filter(w=>has(w,'fuel'))
 const orders=tagged(fixtures.table.receive)
 const carriers=words.filter(w=>props(w).portable&&words.some(other=>pairs.get(kitchen.product+'|'+other)?.results?.includes(w)))
 return [
 ['One complete route',[
 ['Mill','Split WHEELBARROW and BUTTERFLY. Join FLY + WHEEL, install FLYWHEEL and tap it. Take FLOUR from the chute. Keep BUTTER.'],
 ['Orchard and inn','Take FLOWERBED from the square. Set it near the hive, take HONEYCOMB and put it near the sleeping first mate.'],
 ['Bakery','Put FLOUR and BUTTER in the BOWL. Move it into the oven. Take WOOD from the quay shed and FIRECRACKER from the wedding stall. Split FIRECRACKER. Put WOOD and FIRE into the oven in either order. Wait for CAKE.'],
 ['Ferry and wedding','Detach and split FLYWHEEL. Rebuild WHEELBARROW from WHEEL + BARROW. Load CAKE and board once the mate arrives. On the island tap the empty stand while towing the cake.']
 ]],
 ['All solution choices',[
 ['Mill · 2 drives','Join WHEEL with FLY and crank once, or with WATER from the fountain for automatic power. WHEEL alone spins freely. Either drive makes one batch. Remove and split it to recover the parts.'],
 ['Hive · '+initial.length+' first lures',list(initial)+'. Set one within '+(fixtures.hive.radius-1)+' grid steps of the hive. Reclaim it after taking HONEYCOMB.'+(later.length?' '+list(later)+' can also lure bees once you have the honey.':'')],
 ['First mate · '+scents.length+' scents','Place '+list(scents)+' within '+(fixtures.bed.radius-1)+' grid steps of the inn bed. Scent also works inside a placed vessel. Recover the item after he wakes. Split any snack made with BUTTER to recover the baking ingredient.'],
 ['Batter · '+baking.length+' vessels','Mix BUTTER and FLOUR in either order in '+list(baking)+'. The baker can pass ingredients to the counter. Only vessels available before baking count here.'],
 ['Oven','Split FIRECRACKER from the quay into FIRE and CRACKER. Use WOOD with '+list(ignition)+'.'+(combined.length?' Alternatively use '+list(combined)+' for both fuel and ignition.':'')+' FIREWOOD ties up the only FIRE. Heat the vessel of BATTER for '+kitchen.seconds+' seconds.'],
 ['Food reactions',list(snacks)+' can draw a sniff. The bear falls back asleep. All offerings remain intact.'],
 ['Transport · '+(carriers.length+1)+' forms','Load CAKE into WHEELBARROW or carry it as '+list(carriers)+'. Split the portable word near the stand to recover CAKE. Some alternatives use the cake as a spelling ingredient even though the result is inedible.'],
 ['Crossing','Tow the cart aboard, park it on the freight deck or carry the smaller dessert. Freight can wait aboard before the crew arrives. The ferry leaves only after the mate reaches the quay.'],
 ['Handoff · 2 targets','Tap Pip or the empty stand with '+list(orders)+' in tow or on the ground within two grid steps of either target. Smaller cakes can sit on the stand without completing the wedding.'],
 ]],
 ['Design questions still open',[
 ['Cake size','Several combinations bypass the cart. Consider whether each new object should really be small enough to carry.'],
 ['Firecracker','A player might expect a loud bang to wake the sailor. There is no second flame to light the intact firecracker.'],
 ['Scope','This lists distinct puzzle methods. Different walking orders, containers, transfers and timing can lead to the same result. Some methods compete for a single ingredient. The verified routes are examples, not a count of all possible playthroughs.']
 ]]
]
}
export const guideMarkdown=guide=>guide.flatMap(([title,rows])=>['## '+title,'',...rows.map(([key,line])=>'- **'+key+'** — '+line),''])
