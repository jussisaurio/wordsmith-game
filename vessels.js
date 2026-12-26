// A vessel carries one word. Capacity limits the size of that word.
const capacities = new Map([
  ['TEA BOWL', 2], ['WATER BOWL', 3], ['CAKE PAN', 3],
  ['CUP', 1], ['TEACUP', 1], ['FOUNTAIN', 1],
  ['PAN', 2], ['BEDPAN', 2],
  ['WHEELBARROW', 3], ['SACK', 3], ['HOPPER', 3], ['BOWL', 3],
])

export function vessel(word) {
  const capacity = typeof word === 'string' && capacities.get(word.trim().toUpperCase())
  return capacity ? {capacity, material: null, amount: 0} : null
}

function valid(container) {
  if (!container) return false
  const {capacity, amount, material} = container
  return Number.isFinite(capacity) && capacity > 0 &&
    (amount === 0 || amount === 1) && amount <= capacity &&
    (amount === 0 ? material === null : typeof material === 'string' && material.trim() !== '')
}

// A move is atomic even when the destination is smaller than the source.
export function transfer(from, to, max = Infinity) {
  if (from === to || !valid(from) || !valid(to)) return 0
  if (typeof max !== 'number' || !(max >= 1) || !from.amount || to.amount) return 0
  if ((loadSize(from.material) ?? 1) > to.capacity) return 0
  to.material = from.material
  to.amount = 1
  from.amount = 0
  from.material = null
  return 1
}

// Minimum container capacity for a single indivisible object. This is a
// property of the object, independent of which vessel receives it.
const sizes = new Map([
  [1, 'BUTTER CRACKER|WATER CRACKER|HONEY CRACKER|TEA CRACKER|HONEY BUTTER|HONEY BUTTER CRACKER|BUTTER TEA|HONEY TEA|FLOWER TEA|ROCK TEA|HONEY WATER|TEA FLOWER|FLOWER WATER|ROCK FLOUR|WOOD FLOUR|WOODCRACKER'],
  [2, 'CAKE BAR|FIRECRACKER FLOWER|FLYROCK'],
  [3, 'HONEYCOMB CAKE'],
  [1, 'CRACKER|BUTTER|TEA|HONEY|WATER|FIREWATER|FLY|FIREFLY|FLOWER|BUTTERCUP|BUTTERFLY|BAR FLY'],
  [2, 'FIRECRACKER|HONEYCOMB|COMB|ROCK|WOOD|HONEYFLOWER|BUTTERFLOWER|CUPFLOWER|CUPCAKE|TEACAKE|PANCAKE'],
  [3, 'WHEEL|FLYWHEEL|BAR|FIREWOOD|ROCK CAKE|HONEY CAKE|WATER BUTTERCUP|BUTTERFLY FLOWER']
].flatMap(([size,words])=>words.split('|').map(word=>[word,size])))
export const loadSize=word=>sizes.get(word)
