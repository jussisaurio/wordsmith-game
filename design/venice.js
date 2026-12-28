import {storyboard} from './storyboard.js'

const initial={
 party:'train',bear:'with crew',crew:'ship',bridge:'jammed',bell:'buried',
 giant:'unawarded',quick:'bench',super:'deck',race:'unrun',lina:'quay',pie:'counter',height:'heels',diving:'board',air:'separate',
 bill:'gold',walrus:'gold',miniature:'Bill',bottle:'rack',ship:'quay'
}
const cards=[]
function scene(id,group,title,needs,changes,because,but,action,result){
 cards.push({id,group,title,needs,changes,because,but,action,result})
}
function street(id,group,title,needs,changes,...story){
 scene(id,group,title,{party:'city',ship:'quay',...needs},changes,...story)
}
const palace='The rescue',baths='Municipal baths',bridge='Chapel Bridge',hall='Hall of Gold',post='Bottle post',sail='The crossing'
scene('A1',palace,'The catch',{party:'train'},{party:'city',bear:'palace',crew:'quay'},
 'The steamer surfaces inside Venice with thirty passengers and crew, including the three wedding guests.','Its wave throws a museum boat at the crowd.','The bear swings the boat under the arch.','The bell falls and the crowd carries the bear to the palace. Once all thirty are accounted for, the Wordsmith sets out to find Bill, a rescue captain who came down the same way.')
street('A2',palace,'The royal sitting',{bear:'palace',bill:'gold',walrus:'gold'},{bear:'posing'},
 'The crowd crowns its rescuer.','He expects a likeness.','Visit him at the palace.','He makes the gilder wait until you report which side of his face the light will catch.')
for(const [id,first,other] of [['D3','bill',{}],['D5','walrus',{bill:'gold'}]]){
 street(id,palace,'Warn the bear after meeting '+(first==='bill'?'Bill':'the walrus'),
  {bear:'posing|palace',[first]:'awake',...other},{bear:'quay'},
  'You have met a former king.','The bear thinks the statue is a likeness.','Tell him as soon as you reach him.','He resigns or declines on the spot, before the brush touches him.')
}
street('B1','Glassworks','The mirror bench',{quick:'bench'},{quick:'pack'},
 'A MERCURY THERMOMETER hangs at the silvering bath.','MERCURY has no seam.','Feed MERCURY to The Saurus and split QUICKSILVER.','QUICK comes away from SILVER.')
street('B7','Promenade Deck','A strong bond',{super:'deck'},{super:'pack'},
 'The steamer carries SUPERGLUE.','SUPER is attached to GLUE.','Split SUPERGLUE.','SUPER comes away from GLUE.')
street('B3',baths,'The defending champion',{race:'unrun',quick:'bench|pack'},{race:'ida'},
 'Alba offers you the prize if you help her beat her sister.','Ida is faster.','Drop the flag.','Ida wins. Alba wants another go.')
street('B0',baths,'Another heat',{race:'ida'},{race:'unrun'},
 'Alba insists on a rematch.','The sisters are at the far end of the pool.','Call them back to the blocks.','Both sisters are ready to race again.')
street('B2',baths,'Quick Alba',{quick:'pack',race:'unrun|ida'},{quick:'alba',race:'unrun'},
 'Alba only cares about beating Ida.','She needs a little more speed.','Give QUICK to Alba.','QUICK ALBA takes her mark beside Ida.')
street('B8',baths,'A photo finish',{quick:'alba',super:'deck|pack',race:'unrun'},{race:'ida'},
 'QUICK ALBA takes her mark.','Ida is still the champion.','Drop the flag.','Ida touches the wall just ahead of Alba.')
street('B9',baths,'Super quick Alba',{quick:'alba|pack',super:'pack',race:'unrun|ida'},{quick:'alba',super:'alba',race:'unrun'},
 'Alba wants to beat Ida.','Even QUICK ALBA falls just short.','Give SUPER to QUICK ALBA or give SUPER QUICK to Alba.','SUPER QUICK ALBA takes her mark.')
street('B4',baths,'A new champion',{quick:'alba',super:'alba',race:'unrun'},{race:'alba',giant:'trophy'},
 'The sisters are on their blocks.','They need a starter.','Drop the flag.','Alba beats Ida. Ida takes the credit for teaching her. Alba hands you the GIANT PLASTIC TROPHY.')
street('B6',baths,'The prize',{giant:'trophy'},{giant:'pack'},
 'Alba gave you her trophy.','It dwarfs the winner.','Split GIANT PLASTIC TROPHY.','You have GIANT and a PLASTIC TROPHY.')
street('V1',palace,'Vera’s shoes',{height:'heels'},{height:'pack'},
 'Vera is practising alone.','Her dancing partner is downstairs.','Split HIGH HEELS.','HIGH is free to use on the bridge.')
street('B5',baths,'Off the board',{diving:'board'},{diving:'pack'},
 'The board rests on the stone surround.','The race uses separate blocks.','Feed SPRINGBOARD to The Saurus and split DIVING BOARD.','DIVING travels with you.')
street('A6',bridge,'Raise the arch',{bridge:'jammed',height:'pack'},{bridge:'free',bell:'exposed'},
 'Vera needs to reach her partner.','The arch pins the museum.','Remove LOW and apply HIGH to the bridge.','The boat floats out. The crew can reach the fallen bell. Recover HIGH.')
street('A3',bridge,'Headroom',{bridge:'jammed'},{bridge:'free',bell:'exposed'},
 'The museum deckhouse is jammed.','Taking LOW off the bridge alone is insufficient.','Move LOW from the bridge to the deckhouse.','The museum floats free, exposing a cracked bell.')
street('C2',bridge,'Extra hands',{bell:'exposed',giant:'pack'},{bell:'raised'},
 'The pulley still works.','The porter and crew can’t lift the bell clear of the water.','Lend GIANT to the porter.','He hauls up the bell. Bruna chocks it and GIANT is yours again.')
street('C3',bridge,'A working exhibit',{bell:'raised',diving:'pack'},{diving:'bell'},
 'The bell is split from rim to crown.','It cannot hold air.','Apply DIVING.','The crack closes. The clapper becomes a seat, portholes open and a hose uncoils.')
street('C7',bridge,'Air under the rim',{bell:'exposed',diving:'pack'},{diving:'bell',bell:'raised'},
 'The bell’s cracked side leaks air.','The crew cannot lift its dead weight.','Apply DIVING while it’s submerged.','The crack closes. Bruna pumps air under the rim and the crew pull it up. The gallery opens.')
street('C8',bridge,'Recover DIVING',{diving:'bell'},{diving:'pack'},
 'Bruna has no passenger.','The DIVING word is still attached.','Detach DIVING.','The bare bell stays where it was.')
street('C0',bridge,'Air supply',{air:'separate'},{air:'tank'},
 'The stairwell is submerged.','You cannot breathe like the porter.','Have The Saurus rename AQUARIUM to FISH TANK. Split it and AIR HORN. Join AIR and TANK.','You can make the long swim.')
for(const [id,gear,title,action] of [
 ['C4',{diving:'bell'},'Guided dive','Ride the DIVING BELL. Bruna reels it in empty after the porter signals.'],
 ['C5',{air:'tank'},'Swim','Use the AIR TANK.'],
 ['C6',{giant:'bottle',bottle:'carry'},'Ride in glass','Use the GIANT BOTTLE as an air pocket.']
]){
 for(const back of [false,true]){
  scene(id+(back?'R':''),hall,(back?'Return · ':'')+title,{ship:'quay',party:back?'hall':'city',bell:'raised',...gear},{party:back?'city':'hall'},
   'The porter is at the lower landing.','The stairs drop through deep water.',back&&id==='C4'?'Pull the signal cord and ride back up.':action,
   back?'You surface at the bridge.':'You enter the dry Hall. You can leave by any available route.')
 }
}
scene('D1',hall,'The hungry king',{party:'hall',walrus:'gold'},{walrus:'awake'},
 'The gilded walrus stands beside the dancers.','He is solid gold.','Remove GOLD.','He asks if he has missed lunch. You have a living witness.')
scene('D2',hall,'The rescue crew',{party:'hall',bill:'gold'},{bill:'awake',miniature:'model'},
 'Vera leads her gilded husband through their dance. A gold prow peeks out from his folded wing.','The model is part of a single casting.','Remove GOLD.','Bill catches Vera on the dip. He opens his wing and offers the miniature lifeboat with Dot at the wheel.')
scene('D4',hall,'A launch',{party:'hall',miniature:'model'},{miniature:'pack'},
 'Bill volunteers the lifeboat.','An open boat cannot cross a submerged reef.','Detach MINIATURE at the Hall landing.','Dot takes Bill for a lap of the underground basin. The open launch stays below.')
street('E1',post,'Murano',{bottle:'rack'},{bottle:'carry'},
 'Lina ordered a birthday pie. Pia made Beppe the widest mail bottle that fits the reef.','The pie is wider still.','Take the rejected prototype from Pia’s seconds shelf.','It fits the post.')
street('E2',post,'A wider mouth',{bottle:'carry',giant:'pack'},{giant:'bottle'},
 'The neck is one unit wide.','The glass is too narrow to climb through.','Apply GIANT.','The neck now spans four units. The bottle itself is too big for the post.')
street('E4',post,'Recover GIANT',{giant:'bottle',bottle:'carry'},{giant:'pack'},
 'The bottle is empty.','GIANT has other uses.','Detach GIANT.','The bottle returns to ordinary size.')
for(const back of [false,true]){
 scene(back?'E3R':'E3',post,back?'Return post':'Reconnaissance',{ship:'quay',party:back?'light':'city',giant:'bottle',bottle:'carry'},
  {party:back?'city':'light'},
  'The postmistress swims the reef in both directions.','The giant bottle cannot pass.',
  'Step inside, remove GIANT against the inner wall, travel sealed and enlarge it again after surfacing. Step out.',
  back?'You return with the empty bottle.':'The keeper has no vessel. Your crew and ship remain in Venice.')
}
street('E5',post,'Special delivery',{bottle:'carry',giant:'bottle',pie:'counter'},{pie:'delivered'},
 'Lina commissioned a birthday pie.','Beppe refuses to cut through the windows.','Offer him the enlarged bottle, then reduce it and send it.','Tino eats the tiny pie in one bite or shares it if Lina is home. The postmistress returns the bottle and an order for twenty more. Pia helps Beppe bake. You restore the size of the empty.')
street('E6',post,'A smaller order',{bottle:'carry',miniature:'pack',pie:'counter',giant:'pack|unawarded|trophy'},{pie:'delivered'},
 'The pie is larger than the neck.','Pia is already at the reef’s limit.','Shrink the loaded pie dish, post it and recover MINIATURE from the returned dish.','Tino eats it or shares with Lina if she’s home. The postmistress brings back MINIATURE with the dish and his order for twenty more.')
street('E7',post,'Birthday visit',{bottle:'carry',giant:'bottle',lina:'quay'},{lina:'light'},
 'Lina has played dominoes by post for years.','She cannot squeeze through the gap.','Ride with her. Remove GIANT from inside, restore it at the light, then return alone.','Tino races down to meet her. The twins argue over a double six. The twins stay at the light.')
street('E8',post,'Birthday lunch together',{bottle:'carry',giant:'bottle',lina:'quay',pie:'counter'},{lina:'light',pie:'delivered'},
 'Lina wants to go home.','Beppe has a birthday present for her brother.','Ride with Lina and the pie. Restore GIANT at the light before unloading and ride back alone.','The pie grows too. Lina and Tino cut the lighthouse down the middle.')
street('T1',sail,'Try the ship',{ship:'quay',miniature:'pack'},{ship:'trial',miniature:'ship'},
 'You can step on deck without calling the passengers.','The gangway will not reach once you shrink.','Apply MINIATURE.','The ship and anyone aboard shrink together. The rest of the crew remain ashore.')
street('T2',sail,'Back alongside',{ship:'trial',miniature:'ship'},{ship:'quay',miniature:'pack'},
 'The ship is alongside in miniature.','Boarding would swamp it.','Remove MINIATURE.','The gangway reaches the quay.')
street('F0',sail,'Count heads',{bear:'quay',giant:'bottle',bottle:'carry',miniature:'pack'},
 {party:'aboard',crew:'aboard',bear:'aboard',bottle:'moored'},
 'The crew has reunited. The bear refuses to abandon the people who picked you up.','The captain needs everyone on the same crossing.','Moor the enlarged bottle. Speak to the captain and board.','All thirty accounted for, plus Lina if still on the quay. The postmistress waits by the cork.')
scene('F0R',sail,'Disembark',{party:'aboard',ship:'quay',miniature:'pack'},
 {party:'city',crew:'quay',bear:'quay',bottle:'carry'},
 'The ship is alongside.','You want to go ashore.','Cast off the empty bottle and disembark.','The party is back on the quay.')
scene('F1',sail,'A small steamer',{party:'aboard',ship:'quay',miniature:'pack'},{miniature:'ship'},
 'All thirty are aboard.','The ship is wider than the passage.','Apply MINIATURE from the deck.','Hull, cargo and everyone aboard shrink together. The paddles now span two units. Water floods the funnel on a bare dive, forcing immediate recovery.')
scene('F1R',sail,'Restore at the quay',{party:'aboard',ship:'quay',miniature:'ship'},{miniature:'pack'},
 'The ship is outside the bottle.','The quay towers above you.','Detach MINIATURE.','The gangway reaches the quay again.')
scene('F2',sail,'Ship in a bottle',{party:'aboard',miniature:'ship',ship:'quay',bottle:'moored',giant:'bottle'},
 {ship:'inside',bottle:'open'},
 'The model fits.','The giant bottle cannot pass the reef.','Sail in and tie alongside the inner wall.','The Wordsmith can touch the glass from the deck.')
scene('F2R',sail,'Back out',{ship:'inside',bottle:'open'},{ship:'quay',bottle:'moored'},
 'The cork is out.','You want to turn back.','Reverse through the wide neck.','The model is back at the quay.')
scene('F3',sail,'Last collection',{ship:'inside',giant:'bottle',bottle:'open',party:'aboard'},
 {giant:'pack',bottle:'sealed',party:'reef'},
 'The ship is inside.','The bottle must fit the reef.','Touch the inner wall and take GIANT back. The postmistress seals the bottle.','She swims the consignment through. Everything inside shrinks again.')
scene('F6',sail,'Delivery',{party:'reef',bottle:'sealed'},{party:'outer',bottle:'delivered',lina:'light',pie:'delivered'},
 'The postmistress reaches sheltered water. Any remaining pie and Lina arrive with the crew.','The ship is still sealed inside.','The keeper takes the line and removes the cork.','The bottle floats on its side alongside the jetty.')
scene('F7',sail,'The neck',{party:'outer',bottle:'delivered',giant:'pack'},{giant:'bottle',bottle:'empty',ship:'outside'},
 'The model is still inside.','Restoring the ship inside would smash the glass.','Touch the inner wall to restore GIANT. Back out at miniature size.','The ship clears the glass and moves away from the jetty.')
scene('F4',sail,'The old tower',{party:'outer',ship:'outside',miniature:'ship'},{party:'sea',miniature:'pack'},
 'The ship is clear.','The crossing to the tower is open sea.','Remove MINIATURE on deck.','Everyone returns to full size. The twins are playing on the jetty. Beppe sends any unsent pie aboard for the twins. The bear sets the course.')
function validate(s){
 if(s.bear==='quay'&&s.bill!=='awake'&&s.walrus!=='awake')throw Error('Abdication before a witness was freed')
 const aboard=['aboard','reef','outer','sea'].includes(s.party)
 if(aboard!==(s.crew==='aboard')||aboard!==(s.bear==='aboard'))throw Error('Separated crew')
 if((s.ship==='inside')!==['open','sealed','delivered'].includes(s.bottle))throw Error('Ship custody')
 if(s.ship==='inside'&&s.miniature!=='ship')throw Error('Full ship in bottle')
 if(s.giant==='bottle'&&['sealed','delivered','rack'].includes(s.bottle))throw Error('Giant bottle in narrow passage or on shelf')
 if(s.party==='light'&&(s.bottle!=='carry'||s.giant!=='bottle'))throw Error('No return post')
 if(s.party==='hall'&&s.bell!=='raised')throw Error('Shaft blocked')
 if((s.race==='alba')!==(s.giant!=='unawarded'))throw Error('Race prize')
 if(s.party==='sea'&&s.lina!=='light')throw Error('Missing twin')
 if(aboard&&s.bill!=='awake')throw Error('No source for MINIATURE')
 if(s.party==='sea'&&(s.ship!=='outside'||s.miniature==='ship'))throw Error('Invalid departure')
}
export const venice=storyboard(initial,cards,validate,s=>s.party==='sea')
