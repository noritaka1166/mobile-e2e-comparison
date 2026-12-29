import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'

const { visual } = JSON.parse(readFileSync(new URL('../apps/fixtures/baseline-v1.json', import.meta.url)))
const rgb = hex => Number.parseInt(hex.slice(1), 16)
const pixel = ({ data, width }, x, y) => data.readUInt32BE((y * width + x) * 4) >>> 8

// Anchor the crop once on the baseline. Re-centering a candidate would erase the shift.
function square(image, color) {
  const { width, height } = image
  let left = width, top = height, right = -1, bottom = -1, count = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixel(image, x, y) !== color) continue
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
      count++
    }
  }
  const size = right - left + 1
  assert.ok(count > 0 && size === bottom - top + 1 && size * size === count,
    'Expected one solid square in the baseline fixture color')
  return { left, top, size }
}

export function compare(base, candidate, variant) {
  const { width, height } = base
  assert.deepEqual([candidate.width, candidate.height], [width, height], 'Capture dimensions changed')
  const { left, top, size } = square(base, rgb(visual.baseColor))
  const scale = size / 64
  const x0 = left - Math.round(68 * scale)
  const y0 = top - Math.round(68 * scale)
  const side = Math.round(200 * scale)
  assert.ok(x0 >= 0 && y0 >= 0 && x0 + side <= width && y0 + side <= height, 'Panel outside screenshot')
  const diff = new PNG({ width: side, height: side })
  let changed = 0, unexpected = 0
  const shift = variant === 'shift' ? Math.round(visual.shiftX * scale) : 0
  const color = rgb(variant === 'color' ? visual.changedColor : visual.baseColor)
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const px = x + x0, py = y + y0
      const before = pixel(base, px, py), after = pixel(candidate, px, py)
      const inside = px >= left + shift && px < left + shift + size && py >= top && py < top + size
      if (after !== (inside ? color : 0xffffff)) unexpected++
      if (before !== after) changed++
      diff.data.writeUInt32BE(before === after ? 0xffffffff : 0xe3135aff, 4 * (y * side + x))
    }
  }
  const pass = unexpected === 0 && (variant === 'repeat' ? changed === 0 : changed > 0)
  return { diff, result: { variant, x0, y0, side, shift, changed, unexpected, pass } }
}

function capture(dir, variant) {
  const run = basename(dir)
  const id = variant === 'repeat' ? 'S07-base' : 'S07-' + variant
  const label = variant === 'repeat' ? 'repeat' : 'panel'
  if (run.includes('-e2e.') || run.includes('-maestro.')) {
    const root = run.includes('-e2e.')
      ? join(fileURLToPath(new URL('./e2e/artifacts/', import.meta.url)), run, id)
      : join(dir, id)
    const files = readdirSync(root, { recursive: true })
      .filter(f => new RegExp('^(?:[0-9]+-)?' + label + '[.]png$').test(basename(f)))
    assert.equal(files.length, 1, 'Expected one ' + label + ' PNG under ' + root)
    return PNG.sync.read(readFileSync(join(root, files[0])))
  }
  return PNG.sync.read(readFileSync(join(dir, id + (variant === 'repeat' ? '-repeat' : '') + '.png')))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  assert.ok(process.argv[2], 'Pass the directory printed by run-scenarios.sh')
  const dir = resolve(process.argv[2])
  const status = readFileSync(join(dir, 'status.txt'), 'utf8').split('\n')
  for (const mode of ['base', 'color', 'shift']) {
    assert.ok(status.includes('S07-' + mode + ' 0'), 'Missing successful S07-' + mode + ' capture')
  }
  const base = capture(dir, 'base')
  const results = []
  for (const variant of ['repeat', 'color', 'shift']) {
    const { diff, result } = compare(base, capture(dir, variant), variant)
    writeFileSync(join(dir, 'diff-' + variant + '.png'), PNG.sync.write(diff))
    results.push(result)
    if (!result.pass) process.exitCode = 1
  }
  writeFileSync(join(dir, 'diff.json'), JSON.stringify(results, null, 2) + '\n')
  console.table(results)
}
