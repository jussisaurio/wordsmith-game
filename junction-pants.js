// Costumes are whole nouns. The modifier is also the sprite style.
// A fitting leaves both ingredients with the player.
const outfits=[
 ['EGG','An egg in tiny trousers.','I should have stopped at eggplants.','Those fit the egg perfectly. What am I supposed to wear?'],
 ['GLASS','A transparent pair of trousers.','They leave very little to the imagination.','People can already see my knees.'],
 ['SPRING','Trousers with coiled springs for legs.','They keep jumping out of the laundry basket.','I like to stay seated once I sit down.'],
 ['ONION','Trousers made of onion skins.','Every time I take them off there’s another pair underneath.','I’m not crying in front of my ex-wife.'],
 ['WINE','Trousers full of wine.','Dry clean only. Much too late for that.','They’re leaking all over my carpet.'],
 ['ROSE','Trousers made of thorny rose stems.','The thorns are on the inside.','You sit down in those first.'],
 ['OLIVE','Trousers cut to fit an olive.','There’s a tiny toothpick in the pocket.','I couldn’t get a thumb in those.'],
 ['PLATE','A pair of armoured trousers.','I can hear myself coming up the stairs.','Do you have anything I can put on without a squire?'],
 ['OMELETTE','A folded omelette with two trouser legs.','I asked for a breakfast I could take with me.','They’re coming apart at the yolk.'],
 ['SPRING ONION','Trousers with long green onion legs.','The cuffs have roots.','I’ve been standing here long enough without taking root.'],
 ['SWINE','A pig in trousers.','He’s got his own little wallet.','That gentleman is still wearing them.']
]
const index=column=>Object.fromEntries(outfits.map(row=>[row[0]+' PANTS',row[column]]))
export const pantsStyles=index(0)
export const pantsAsides=index(2)
export const fittings=Object.fromEntries(outfits.map(([style,,,line])=>[style+' PANTS',[line]]))
export const pantsSenses=Object.fromEntries(outfits.map(([style,meaning])=>[style+' PANTS',['artifact',meaning]]))
