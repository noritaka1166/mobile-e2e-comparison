import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const { PLATFORM, DEVICE_ID } = process.env;
const control = process.argv[2] === '--default-color';
assert(!process.argv[2] || control);
const android = PLATFORM === 'android';
assert(android ? /^emulator-\d+$/.test(DEVICE_ID) :
  PLATFORM === 'ios' && /^[a-f0-9-]{36}$/i.test(DEVICE_ID));
const app = 'org.mobilee2e.benchmark';
const { deadlineMs } = JSON.parse(readFileSync(new URL('../../apps/fixtures/baseline-v1.json', import.meta.url)));
const tree = () => JSON.parse(execFileSync('python3', [import.meta.dirname + '/tree.py', '--hybrid']));
const device = android
  ? new (await import('@midscene/android')).AndroidDevice(DEVICE_ID)
  : new (await import('@midscene/ios')).IOSDevice({ wdaHost: '127.0.0.1', wdaPort: 8100 });

async function locate(key) {
  const end = performance.now() + deadlineMs;
  do {
    const value = tree()[key];
    if (performance.now() > end) break;
    if (value) return value;
    await sleep(200);
  } while (performance.now() < end);
  throw Error('Timeout ' + key);
}

try {
  await device.connect();
  const size = await device.size();
  let sx = 1, sy = 1;
  if (android) {
    const screen = await device.getScreenSize();
    const [w, h] = (screen.override || screen.physical).split('x').map(Number);
    sx = size.width / w;
    sy = size.height / h;
    const shell = (...args) => execFileSync('adb', ['-s', DEVICE_ID, 'shell', ...args]);
    shell('am', 'force-stop', app);
    shell('am', 'start', '-W', '-n', app + '/.MainActivity', '--es', 'scenario', 'S11');
  } else {
    execFileSync('xcrun', ['simctl', 'launch', '--terminate-running-process', DEVICE_ID,
      app, '-scenario', 'S11']);
  }
  await sleep(1000);
  const steps = control ? ['hybrid_open', 'Submit'] : ['hybrid_open', 'Blue', 'Submit'];
  for (const key of steps) {
    const node = await locate(key);
    const x = Math.round(node.x * sx), y = Math.round(node.y * sy);
    assert(x >= 0 && y >= 0 && x < size.width && y < size.height);
    console.log('tap', key);
    await device.inputPrimitives.pointer.tap({ x, y });
    await sleep(500);
  }
  const expected = control ? 'Saved red' : 'Saved blue';
  assert.equal(await locate('hybrid_result'), expected);
  console.log('PASS S11', expected);
} finally {
  await device.destroy();
}
