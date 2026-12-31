import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { android, request, visible, find } from './session.mjs'

const { SCENARIO, TARGET } = process.env
const tap = async id => request(await visible(id) + '/click', {})
async function choosePermission(variant, pattern) {
  const end = performance.now() + Number(process.env.DEADLINE)
  if (android) {
    const choice = variant === 'allow' ? '@text="While using the app"'
      : '@text="Don\'t allow" or @text="Don’t allow"'
    do {
      const matches = await request('/elements', {
        using: 'xpath', value: '//android.widget.Button[' + choice + ']'
      })
      if (matches.length === 1) {
        const id = matches[0]['element-6066-11e4-a52e-4f735466cecf']
        return request('/element/' + id + '/click', {})
      }
      await new Promise(resolve => setTimeout(resolve, 150))
    } while (performance.now() < end)
  } else {
    const alert = args => request('/execute/sync', { script: 'mobile: alert', args: [args] })
    do {
      let buttons = []
      try {
        buttons = await alert({ action: 'getButtons' })
      } catch (error) {
        if (!/no (such |open )?alert|alert is not present/i.test(error.message)) throw error
      }
      const label = buttons.find(name => pattern.test(name))
      if (label) return alert({ action: variant === 'deny' ? 'dismiss' : 'accept', buttonLabel: label })
      await new Promise(resolve => setTimeout(resolve, 150))
    } while (performance.now() < end)
  }
  throw Error('Missing permission choice: ' + variant)
}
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
    case 'S06': {
      await visible('blocked_count', '0')
      if (process.env.VARIANT === 'missing') assert.equal((await find('blocked_button')).length, 0)
      else assert.equal(await request(await visible('blocked_button') + '/enabled'), false)
      const start = performance.now()
      let returned = false
      try {
        await tap('blocked_button')
        returned = true
      } finally {
        console.log('S06 tap', returned ? 'returned' : 'threw', Math.round(performance.now() - start), 'ms')
        await visible('blocked_count', '0')
        console.log('S06 count verified')
      }
      throw new Error('S06 tap returned without an error')
    }
    case 'S07': {
      await visible('visual_panel')
      const path = process.env.RUN_OUT + '/' + process.env.CASE
      await writeFile(path + '.png', Buffer.from(await request('/screenshot'), 'base64'))
      if (process.env.VARIANT === 'base') {
        await writeFile(path + '-repeat.png', Buffer.from(await request('/screenshot'), 'base64'))
      }
      break
    }
    case 'S08':
      await request(await visible('unicode_input') + '/value', { text: process.env.SAMPLE })
      await tap('unicode_save')
      for (const [id, expected] of [['unicode_bytes', process.env.HEX], ['unicode_value', process.env.SAMPLE]]) {
        assert.equal(await request(await visible(id) + '/text'), expected)
      }
      break
    case 'S12': {
      const { VARIANT, CHOICE, EXPECTED } = process.env
      if (VARIANT !== 'recover') {
        await visible('permission_status', 'Ready')
        await tap('permission_request')
        await choosePermission(VARIANT, new RegExp(CHOICE))
      }
      await visible('permission_status', EXPECTED)
      break
    }
    case 'S11':
      await tap('hybrid_open')
      for (const label of ['Blue', 'Submit']) {
        const selector = android ? "@text='" + label + "' or @content-desc='" + label + "'"
          : "@label='" + label + "'"
        const end = performance.now() + Number(process.env.DEADLINE)
        let element
        do {
          const matches = await request('/elements', { using: 'xpath', value: '//*[' + selector + ']' })
          if (matches.length) {
            element = matches.at(-1)['element-6066-11e4-a52e-4f735466cecf']
            break
          }
          await new Promise(resolve => setTimeout(resolve, 150))
        } while (performance.now() < end)
        assert(element, 'Missing ' + label)
        await request('/element/' + element + '/click', {})
      }
      await visible('hybrid_result', 'Saved blue')
      break
    case 'S16':
      await request(await visible('login_user') + '/value', { text: process.env.LOGIN_USER })
      await request(await visible('login_code') + '/value', { text: process.env.LOGIN_CODE })
      await tap('login_submit')
      await visible('home_title', 'Home')
      console.log('S16 Home verified')
      assert.equal(await request(await visible('home_title') + '/text'), 'Wrong home')
      break
    default: throw new Error('Unknown scenario')
  }
  console.log(SCENARIO, 'passed')
} finally {
  await request('', undefined, 'DELETE')
}
