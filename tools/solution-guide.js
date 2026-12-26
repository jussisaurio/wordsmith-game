// Reviewed design notes shared by both spoiler reports. Route coverage lives
// in solution-coverage.test.js, town-paths.js and combinations-play.test.js.
export const guide=[
 ['One complete route',[
 ['Mill','Split WHEELBARROW and BUTTERFLY. Join FLY + WHEEL, install FLYWHEEL and tap it. Take FLOUR from the chute. Keep BUTTER.'],
 ['Orchard and inn','Take FLOWERBED from the square. Set it near the hive, take HONEYCOMB and put it near the sleeping first mate.'],
 ['Bakery','Put FLOUR and BUTTER in the BOWL. Move it into the oven. Take WOOD from the quay shed and FIRECRACKER from the wedding stall. Split FIRECRACKER. Put WOOD and FIRE into the oven in either order. Wait for CAKE.'],
 ['Ferry and wedding','Detach and split FLYWHEEL. Rebuild WHEELBARROW from WHEEL + BARROW. Load CAKE and board once the mate arrives. On the island tap the empty stand while towing the cake.']
 ]],
 ['All solution choices',[
 ['Mill · 2 drives','Join WHEEL with FLY and crank once, or with WATER from the fountain for automatic power. WHEEL alone spins freely. Either drive makes one batch. Remove and split it to recover the parts.'],
 ['Hive · 8 first lures','FLOWERBED, FLOWER, BUTTERCUP, BUTTERFLOWER, BUTTERFLY FLOWER, CUPFLOWER, FIRE-WHEEL or WATER BUTTERCUP. Set one within five grid steps of the hive. Reclaim it after taking HONEYCOMB. HONEYFLOWER attracts bees too, but requires that same honey first.'],
 ['First mate · 4 scents, all require the hive','Place HONEYCOMB, HONEY, HONEYFLOWER or HONEY CAKE within two grid steps of the inn bed. Scent also works inside a placed vessel. Recover the item after he wakes. HONEY CAKE lets you wake him and transport the cake with the same word.'],
 ['Batter · 2 vessels','Mix BUTTER and FLOUR in either order in the bakery BOWL or inn PAN. You can combine them in the pack or in the world. The baker can pass ingredients to the counter. Only BOWL and PAN can bake.'],
 ['Oven','Split FIRECRACKER from the quay into FIRE and CRACKER. Use FIRE with the separate WOOD. Joining them makes FIREWOOD but uses the only ignition source. Heat the vessel of BATTER for 2.5 seconds.'],
 ['Food reactions','CRACKER, BUTTER and desserts without honey draw two sniffs. The bear falls back asleep. All offerings remain intact.'],
 ['Transport · 6 forms','Load the heavy CAKE into WHEELBARROW, or join it with CUP, PAN, TEA, ROCK or HONEY to carry CUPCAKE, PANCAKE, TEACAKE, ROCK CAKE or HONEY CAKE. Recover the ingredient first if it is in use. TEA and CUP come from the inn TEACUP.'],
 ['Crossing','Tow the cart aboard, park it on the freight deck or carry the smaller dessert. Freight can wait aboard before the crew arrives. The ferry leaves only after the mate reaches the quay.'],
 ['Handoff · 2 targets','Tap Pip or the empty stand with the full CAKE in tow or on the ground within two grid steps of either target. Small cakes can sit on the stand. Pick one back up and split it near the stand to restore the full CAKE. Only that cake ends the level.']
 ]],
 ['Design questions still open',[
 ['Cake size','All five small cakes bypass the cart. The player can undo the transformation at the wedding. That makes five spellings of one trick, with an extra use for HONEY CAKE.'],
 ['Firecracker','A player might expect a loud bang to wake the sailor. There is no second flame to light the intact firecracker.'],
 ['Scope','This lists distinct puzzle methods. Different walking orders, containers, transfers and timing can lead to the same result. Some methods compete for a single ingredient. The verified routes are examples, not a count of all possible playthroughs.']
 ]]
]
export const guideMarkdown=guide.flatMap(([title,rows])=>['## '+title,'',...rows.map(([key,line])=>'- **'+key+'** — '+line),''])
