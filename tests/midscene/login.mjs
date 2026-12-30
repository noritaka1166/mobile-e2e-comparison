import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const { PLATFORM, DEVICE_ID } = process.env;
const android = PLATFORM === 'android';
assert(android ? /^emulator-\d+$/.test(DEVICE_ID) :
  PLATFORM === 'ios' && /^[a-f0-9-]{36}$/i.test(DEVICE_ID));
const app = 'org.mobilee2e.benchmark';
const { login } = JSON.parse(readFileSync(new URL('../../apps/fixtures/baseline-v1.json', import.meta.url)));
const tree = () => JSON.parse(execFileSync('python3', [import.meta.dirname + '/tree.py']));
const device = android
  ? new (await import('@midscene/android')).AndroidDevice(DEVICE_ID)
  : new (await import('@midscene/ios')).IOSDevice({ wdaHost: '127.0.0.1', wdaPort: 8100 });

async function check(valid, control) {
  if (android) {
    const shell = (...args) => execFileSync('adb', ['-s', DEVICE_ID, 'shell', ...args]);
    shell('am', 'force-stop', app);
    shell('am', 'start', '-W', '-n', app + '/.MainActivity', ...(control ? ['--es', 'scenario', 'S16'] : []));
  } else {
    execFileSync('xcrun', ['simctl', 'launch', '--terminate-running-process', DEVICE_ID, app,
      ...(control ? ['-scenario', 'S16'] : [])]);
  }
  await sleep(1000);
  const nodes = tree();
  const size = await device.size();
  if (android) {
    const screen = await device.getScreenSize();
    const [width, height] = (screen.override || screen.physical).split('x').map(Number);
    for (const key of ['login_user', 'login_code', 'login_submit']) {
      nodes[key].x = Math.round(nodes[key].x * size.width / width);
      nodes[key].y = Math.round(nodes[key].y * size.height / height);
    }
  }
  const { pointer, keyboard } = device.inputPrimitives;
  for (const key of ['login_user', 'login_code', 'login_submit']) {
    assert(nodes[key], key);
    const { x, y } = nodes[key];
    assert(x >= 0 && y >= 0 && x < size.width && y < size.height, key);
    await pointer.tap(nodes[key]);
    if (key === 'login_submit') break;
    await sleep(500);
    await keyboard.typeText(key === 'login_user' ? login.user : valid ? login.code : login.invalidCode,
      { autoDismissKeyboard: false });
  }
  await sleep(1000);
  const result = tree();
  assert.equal(result[valid ? 'home_title' : 'login_error'], valid ? 'Home' : 'Invalid code');
  assert(!Object.hasOwn(result, valid ? 'login_error' : 'home_title'));
  if (control) assert.equal(result.home_title, 'Wrong home', 'S16 deliberate mismatch');
}

try {
  await device.connect();
  console.log(await device.size());
  const mode = process.argv[2] ?? 'S01';
  assert(['S01', 'S16', 'S01-valid', 'S01-invalid'].includes(mode));
  const cases = mode === 'S01' ? [true, false] : [mode !== 'S01-invalid'];
  for (const valid of cases) {
    await check(valid, mode === 'S16');
    console.log(mode, valid ? 'valid' : 'invalid', 'PASS');
  }
} finally {
  await device.destroy();
}
