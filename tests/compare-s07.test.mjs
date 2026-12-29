import assert from 'node:assert/strict'
import test from 'node:test'
import { PNG } from 'pngjs'
import { compare } from './compare-s07.mjs'

function fixture(dx = 0, color = 0x2468ccff) {
  const image = new PNG({ width: 240, height: 300 })
  image.data.fill(255)
  for (let y = 118; y < 182; y++) {
    for (let x = 88 + dx; x < 152 + dx; x++) image.data.writeUInt32BE(color, (y * 240 + x) * 4)
  }
  return image
}

test('ignore system chrome but detect every changed panel pixel', () => {
  const repeat = fixture()
  repeat.data[0] = 0
  assert.equal(compare(fixture(), repeat, 'repeat').result.pass, true)
  repeat.data[(60 * 240 + 30) * 4] = 0
  assert.equal(compare(fixture(), repeat, 'repeat').result.pass, false)
})

test('match the exact color and displacement, reject unrelated changes', () => {
  const color = compare(fixture(), fixture(0, 0x2868ccff), 'color').result
  assert.equal(color.pass, true)
  assert.equal(color.changed, 64 * 64)
  const shift = compare(fixture(), fixture(2), 'shift').result
  assert.equal(shift.pass, true)
  assert.equal(shift.changed, 2 * 2 * 64)
  assert.equal(compare(fixture(), fixture(1), 'shift').result.pass, false)
  assert.equal(compare(fixture(), fixture(), 'color').result.pass, false)
  assert.throws(() => compare(fixture(), new PNG({ width: 200, height: 200 }), 'repeat'))
})
