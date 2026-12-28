// Left and right shores of the dance floor, including the launch berth.
const hallPieces=[3,3,3,4,6].flatMap((left,i)=>[
 ['pool',1,4+i,left-1,1],['pool',15-left,4+i,left-1,1]
])

// Inclusive spans of the mosaic, including the two thresholds.
export const postSpans=[[9,12],[0,12],[3,12],[5,10],[6,8],[7,7]]
const postPieces=[]
for(let row=0;row<5;row++){
 const [left,right]=postSpans[row]
 if(left>1)postPieces.push([row?'canal':'mail',1,row+4,left-1])
 if(right<13)postPieces.push(['canal',right+1,row+4,13-right])
}


// Floor pieces and neighbours occupy the same grid as the player.
// Coordinates are in tiles, including the full footprint of each furnishing.
export const neighbours={
 lina:['quay',2,7,'Lina','master'],
 beppe:['glassworks',5,5,'Beppe','porter'],
 alba:['baths',7,5,'Alba','gilder'],
 ida:['baths',7,7,'Ida','pilot'],
 pia:['glassworks',10,7,'Pia','master'],
 bruna:['bridge',3,5,'Bruna','pilot'],
 vera:['palace',10,4,'Vera','postmistress']
}
// A counter has one storage site. Its matching district pieces extend that
// same surface to both ends without creating extra slots or walkable floor.
export const surfaces={wool:'polish',meal:'stove',tank:'catch',case:'trunks',glue:'repair',horn:'ring',bottle:'rack',pie:'pastry',heels:'shoeStand'}
export const districts={
 quay:[
 ['canal',1,4],['canal',4,4,2],['canal',1,8,6],['canal',4,7,2],
 ['canal',9,8,5],['canal',10,7,4],['canal',12,6,2],
 ['cafe',1,6,1,2],['dominoes',3,7],['planter',6,7],['planter',8,8]
],
 lair:[['reef',1,4,3,5],['reef',4,4,1,1],['reef',4,7,1,2],['reef',5,8,2],['reef',10,7,4,2],['reef',12,6,2],['reef',10,4,4]],
 market:[
 ['fish',1,4,2],['fish',4,4,2],['canal',6,4,4],['catch',10,4],['catch',12,4],['canal',13,4],
 ['canal',1,6,2,3],['fish',3,7,3],['canal',3,8,4],['canal',8,8,6],
 ['canal',9,7,5],['canal',9,6,5]
],
 baths:[
 ['canal',1,4,3],['canal',1,5,6,4],['bench',9,4,2],
 ['canal',11,4,3],['canal',12,6,2],['canal',11,7,3],['canal',10,8,4]
],
 bridge:[
 ['canal',1,4],['canal',1,6,4,3],['canal',5,7,1,2],
 ['canal',9,8,5],['canal',12,7,2],['canal',13,4,1,3],
 ['bench',10,4,2],['planter',12,4],['garden',9,7,3]
],
 post:postPieces,
 glassworks:[
 ['rack',9,4],['rack',11,4],['kiln',1,7,2,2],['glass',4,7,3],['glass',10,6,3],
 ['canal',12,4,2],['canal',12,5,2],['canal',13,6],['canal',11,7,3],
 ['canal',9,8,5],['canal',3,8,3]
],
 palace:[['dais',1,4,5],['tailor',8,4,2],['wardrobe',12,4,2],['loggia',1,5,2],['loggia',1,6],['loggia',13,6],['loggia',1,7,3],['loggia',11,7,3],['loggia',1,8,4],['loggia',10,8,4]],
 hall:hallPieces,
 light:[['dominoes',7,5],['canal',1,4,3,5],['canal',4,7,2,2],['canal',11,4,3,5],['canal',10,6,1,3],['canal',9,8]],
 deck:[
 ['trunks',1,4,2],['trunks',4,4],['ring',9,4],['ring',11,4],
 ['coil',1,6],['coil',13,6],['repair',2,6],['bench',11,6,2],
 ['canal',1,7,2],['canal',12,7,2],['canal',1,8,4],['canal',10,8,4]
]
}

export const basinBounds={left:36,right:224,top:166,bottom:266}
