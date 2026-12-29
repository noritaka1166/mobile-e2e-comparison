import { setTimeout as sleep } from 'node:timers/promises'

const { APP_ID, PLATFORM, DEVICE_ID, DEADLINE } = process.env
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
const { SCENARIO, SEED } = process.env
const args = SCENARIO ? ['-scenario', SCENARIO] : []
if (SCENARIO === 'S04') args.push('-seed', SEED)
if (SCENARIO === 'S06' || SCENARIO === 'S07') args.push('-variant', process.env.VARIANT)
const extras = args.map((arg, i) => i % 2 ? arg : '--es ' + arg.slice(1)).join(' ')
const session = await request('/session', { capabilities: { alwaysMatch: {
  platformName: android ? 'Android' : 'iOS',
  'appium:automationName': android ? 'UiAutomator2' : 'XCUITest',
  'appium:udid': DEVICE_ID, 'appium:noReset': true,
  ...(android ? { 'appium:appPackage': APP_ID, 'appium:appActivity': '.MainActivity', 'appium:optionalIntentArguments': extras }
              : { 'appium:bundleId': APP_ID, 'appium:processArguments': { args } })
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
export { android, request, find, visible }
