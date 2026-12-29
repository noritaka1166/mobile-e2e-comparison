import assert from 'node:assert/strict'
import { setTimeout as sleep } from 'node:timers/promises'

const { APP_ID, PLATFORM, DEVICE_ID, LOGIN_USER, LOGIN_CODE, CASE, DEADLINE } = process.env
const android = PLATFORM === 'android'
let base = process.env.APPIUM_URL ?? 'http://127.0.0.1:4731'
async function request(path, body, method = body ? 'POST' : 'GET') {
  const response = await fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(path === '/session' ? 240000 : 90000)
  })
  const { value } = await response.json()
  if (!response.ok) throw new Error(value.message)
  return value
}
const session = await request('/session', { capabilities: { alwaysMatch: {
  platformName: android ? 'Android' : 'iOS',
  'appium:automationName': android ? 'UiAutomator2' : 'XCUITest',
  'appium:udid': DEVICE_ID, 'appium:noReset': true,
  ...(android ? { 'appium:appPackage': APP_ID, 'appium:appActivity': '.MainActivity' }
              : { 'appium:bundleId': APP_ID })
} } })
base += '/session/' + session.sessionId
const find = id => request('/elements', android
  ? { using: 'id', value: APP_ID + ':id/' + id }
  : { using: 'accessibility id', value: id })
async function visible(id, expected) {
  const end = performance.now() + Number(DEADLINE)
  do {
    const matches = await find(id)
    if (matches.length === 1) {
      const path = '/element/' + matches[0]['element-6066-11e4-a52e-4f735466cecf']
      if (await request(path + '/displayed') &&
          (expected === undefined || await request(path + '/text') === expected)) return path
    }
    await sleep(150)
  } while (performance.now() < end)
  throw new Error('Timeout waiting for ' + id)
}
try {
  for (const [id, text] of [['login_user', LOGIN_USER], ['login_code', LOGIN_CODE]]) {
    await request(await visible(id) + '/value', { text })
  }
  await request(await visible('login_submit') + '/click', {})
  if (CASE === 'code') await visible('home_title', 'Home')
  else {
    await visible('login_error', 'Invalid code')
    assert.equal((await find('home_title')).length, 0)
  }
  console.log('S01 passed', CASE)
} finally {
  await request('', undefined, 'DELETE')
}
