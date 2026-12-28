import {has,parse} from './venice-words.js'
import {pace,substantive,fixtures,kings,sizes,heights,gilding,vessel,steamer,postalGauge} from './venice-rules.js'

function adjustment(word,values,fallback){
 for(const trait of parse(word).traits)if(Object.hasOwn(values,trait))return values[trait]
 return fallback
}
export const speed=word=>adjustment(word,pace,1)
export const sizeTrait=word=>parse(word).traits.find(trait=>Object.hasOwn(sizes,trait))
export const scale=word=>sizes[sizeTrait(word)]??1
export const shrinking=item=>sizes[item?.word]<1
export const enlarging=item=>sizes[item?.word]>1
export const height=word=>adjustment(word,heights,0)
export function attached(word){
 const {base}=parse(word)
 return fixtures.has(base)||Object.hasOwn(kings,base)
}
export function bulk(word){
 const {base}=parse(word)
 return scale(word)*(substantive[base]?.bulk??1)
}
export const oversized=word=>bulk(word)>1
export const canLift=word=>!!substantive[parse(word).base]?.lift&&!has(word,gilding)&&oversized(word)
const elevation=word=>scale(word)*(2+height(word))
export const clearsArch=(bridge,roof)=>elevation(bridge)>elevation(roof)
export const transport=w=>parse(w).base===vessel.base&&!has(w,gilding)&&scale(w)>=3

// A carrier changes the scale of its passengers together, including an
// independently resized ship. Once loaded, only the carrier faces the gauge.
export function manifest(ship,glass,loaded){
 const boat=scale(ship),jar=scale(glass)
 const cast=has(ship,gilding),sealed=has(glass,gilding)
 const fits=steamer.width*boat<=vessel.opening*jar&&
            steamer.length*boat<=vessel.length*jar&&
            steamer.height*boat<=vessel.width*jar
 const canLoad=!!glass&&!sealed&&!cast&&!loaded&&fits
 const canPost=loaded&&!cast&&!sealed&&vessel.width*jar<=postalGauge
 return {fits,canLoad,canPost}
}
