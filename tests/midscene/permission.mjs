import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const { PLATFORM, DEVICE_ID } = process.env;
const mode = process.argv[2];
assert(['allow', 'deny', 'recover'].includes(mode));
const android = PLATFORM === 'android';
assert(android ? /^emulator-\d+$/.test(DEVICE_ID) :
  PLATFORM === 'ios' && /^[a-f0-9-]{36}$/i.test(DEVICE_ID));
const app = 'org.mobilee2e.benchmark';
const { deadlineMs } = JSON.parse(readFileSync(new URL('../../apps/fixtures/baseline-v1.json', import.meta.url)));
const tree = () => JSON.parse(execFileSync('python3', [import.meta.dirname + '/tree.py', '--permission']));
const device = android
  ? new (await import('@midscene/android')).AndroidDevice(DEVICE_ID)
  : new (await import('@midscene/ios')).IOSDevice({ wdaHost: '127.0.0.1', wdaPort: 8100 });

async function locate(key, expected) {
  const end = performance.now() + deadlineMs;
  do {
    const value = tree()[key];
    if (performance.now() > end) break;
    if (value && (!expected || value === expected)) return value;
    await sleep(200);
  } while (performance.now() < end);
  throw Error('Timeout ' + key);
}

try {
  execFileSync('bash', [import.meta.dirname + '/../prepare-permission.sh', mode]);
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
    shell('am', 'start', '-W', '-n', app + '/.MainActivity', '--es', 'scenario', 'S12');
  } else {
    execFileSync('xcrun', ['simctl', 'launch', '--terminate-running-process', DEVICE_ID,
      app, '-scenario', 'S12']);
  }
  await sleep(1000);
  if (mode !== 'recover') {
    await locate('permission_status', 'Ready');
    for (const key of ['permission_request', mode]) {
      const node = await locate(key);
      const x = Math.round(node.x * sx), y = Math.round(node.y * sy);
      assert(x >= 0 && y >= 0 && x < size.width && y < size.height);
      console.log('tap', key);
      await device.inputPrimitives.pointer.tap({ x, y });
      await sleep(600);
    }
  }
  const expected = mode === 'deny' ? 'Denied' : 'Granted';
  await locate('permission_status', expected);
  console.log('PASS S12', mode, expected);
} finally {
  await device.destroy();
}
