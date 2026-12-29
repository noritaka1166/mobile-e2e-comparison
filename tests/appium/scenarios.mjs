import assert from 'node:assert/strict'
import { android, request, visible, find } from './session.mjs'

const { SCENARIO, TARGET } = process.env
const tap = async id => request(await visible(id) + '/click', {})
async function choices() {
  const attr = android ? '@text' : '@label'
  const buttons = android ? '//*' : '//XCUIElementTypeButton'
  const query = predicate => request('/elements', { using: 'xpath', value: buttons + '[' + predicate + ']' })
  await visible('choice_b', 'Open')
  const exact = await query(attr + "='Open'")
  assert.equal(exact.length, 2)
  assert.equal((await query("starts-with(" + attr + ",'Open')")).length, 3)
  const second = '/element/' + exact[1]['element-6066-11e4-a52e-4f735466cecf']
  const identity = await request(second + '/attribute/' + (android ? 'resource-id' : 'name'))
  assert.equal(identity, android ? process.env.APP_ID + ':id/choice_b' : 'choice_b')
  assert.equal(await request(second + '/enabled'), true)
  await request(second + '/click', {})
  await visible('choice_result', 'B')
}
async function list() {
  const id = 'row_' + TARGET
  for (let i = 0; i <= 20; ++i) {
    const [match] = await find(id)
    if (match && await request('/element/' + match['element-6066-11e4-a52e-4f735466cecf'] + '/displayed')) break
    assert.ok(i < 20, 'Row not visible after 20 swipes')
    if (android) {
      const { width, height } = await request('/window/rect')
      await request('/execute/sync', { script: 'mobile: scrollGesture', args: [{
        left: 0, top: Math.round(height * 0.15), width, height: Math.round(height * 0.7),
        direction: 'down', percent: 0.9
      }] })
    } else {
      await request('/execute/sync', { script: 'mobile: swipe', args: [{ direction: 'up', velocity: 900 }] })
    }
  }
  await tap(id)
  await visible('detail_id', TARGET)
  await visible('detail_title', 'Item ' + TARGET)
}
try {
  switch (SCENARIO) {
    case 'S02': await choices(); break
    case 'S03':
      await visible('delay_ready', 'Ready')
      await tap('delayed_button')
      await visible('delay_result', 'Done')
      break
    case 'S04':
      await tap('fetch_button')
      await visible('fetch_result', 'Loaded')
      assert.equal((await find('loading')).length, 0)
      await visible('fetch_count', '1')
      break
    case 'S05': await list(); break
    default: throw new Error('Unknown scenario')
  }
  console.log(SCENARIO, 'passed')
} finally {
  await request('', undefined, 'DELETE')
}
