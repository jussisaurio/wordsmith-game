import {book} from './dialogue.js'
// Costumes are whole nouns. The modifier is also the sprite style.
// A fitting leaves both ingredients with the player.
const outfits=[
 [
  "EGG",
  "An egg in tiny trousers."
 ],
 [
  "GLASS",
  "A transparent pair of trousers."
 ],
 [
  "SPRING",
  "Trousers with coiled springs for legs."
 ],
 [
  "ONION",
  "Trousers made of onion skins."
 ],
 [
  "WINE",
  "Trousers full of wine."
 ],
 [
  "ROSE",
  "Trousers made of thorny rose stems."
 ],
 [
  "OLIVE",
  "Trousers cut to fit an olive."
 ],
 [
  "PLATE",
  "A pair of armoured trousers."
 ],
 [
  "OMELETTE",
  "A folded omelette with two trouser legs."
 ],
 [
  "SPRING ONION",
  "Trousers with long green onion legs."
 ],
 [
  "SWINE",
  "A pig in trousers."
 ]
]
export const pantsStyles=Object.fromEntries(outfits.map(([style])=>[style+" PANTS",style]))
export const fittings=book.junction.fittings
export const pantsSenses=Object.fromEntries(outfits.map(([style,meaning])=>[style+' PANTS',['artifact',meaning]]))
