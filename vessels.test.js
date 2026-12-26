import test from 'node:test'
import assert from 'node:assert/strict'
import {vessel, transfer} from './vessels.js'

function filled(word, material, amount) {
  const v = vessel(word)
  return {...v, material, amount: amount ?? 1}
}

test('each supported word produces an independent empty vessel', () => {
  for (const [capacity, names] of [
    [1, ['CUP', 'TEACUP', 'FOUNTAIN']],
    [2, ['PAN', 'BEDPAN']],
    [3, ['WHEELBARROW', 'SACK', 'HOPPER', 'BOWL']],
  ]) {
    for (const name of names) {
      assert.deepEqual(vessel(name), {capacity, material: null, amount: 0})
      assert.notEqual(vessel(name), vessel(name))
    }
  }
  for (const name of ['WATER', 'FLOUR', 'BARROW', 'WHEEL', 'constructor', null]) {
    assert.equal(vessel(name), null)
  }
})

test('one intact batch moves through carriers of every size', () => {
  let source = filled('HOPPER','FLOUR')
  for (const word of ['CUP','TEACUP','PAN','BEDPAN','WHEELBARROW','BOWL','SACK']) {
    const target = vessel(word)
    assert.equal(transfer(source,target,0.5),0)
    assert.equal(transfer(source,target),1)
    assert.equal(transfer(source,target),0)
    assert.equal(source.amount,0)
    assert.equal(source.material,null)
    assert.deepEqual(target,filled(word,'FLOUR'))
    source = target
  }
})

test('occupied carriers cannot stack or mix loads', () => {
  const water = filled('FOUNTAIN', 'WATER')
  const flour = filled('BOWL','FLOUR')
  const pan = vessel('PAN')
  assert.equal(transfer(water,pan),1)
  assert.equal(transfer(flour,pan),0)
  assert.equal(transfer(filled('CUP','WATER'),pan),0)
  assert.deepEqual(pan,filled('PAN','WATER'))
  assert.equal(transfer(pan,water),1)
  assert.equal(transfer(flour,pan),1)
  assert.deepEqual(pan,filled('PAN','FLOUR'))
})

test('invalid inputs and self transfers leave both sides untouched', () => {
  const source = filled('SACK', 'FLOUR')
  const target = vessel('BOWL')
  for (const max of [0, -1, NaN, null, '1']) assert.equal(transfer(source, target, max), 0)
  assert.equal(transfer(source, source), 0)
  assert.equal(transfer(target, source), 0)
  for (const bad of [null, {}, {...source, amount: 0.5}, {...source, amount: 2}, {...source, amount: 4}, {...source, amount: -1},
    {...source, material: null}, {...source, capacity: Infinity}]) {
    assert.equal(transfer(source, bad), 0)
    assert.equal(transfer(bad, target), 0)
  }
  assert.deepEqual(source, filled('SACK', 'FLOUR'))
  assert.deepEqual(target, vessel('BOWL'))
})
