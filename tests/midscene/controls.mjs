import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const { PLATFORM, DEVICE_ID } = process.env;
const android = PLATFORM === 'android';
assert(android ? /^emulator-\d+$/.test(DEVICE_ID) :
  PLATFORM === 'ios' && /^[a-f0-9-]{36}$/i.test(DEVICE_ID));
const app = 'org.mobilee2e.benchmark';
const fixture = JSON.parse(readFileSync(new URL('../../apps/fixtures/baseline-v1.json', import.meta.url)));
const tree = () => JSON.parse(execFileSync('python3', [import.meta.dirname + '/tree.py']));
const device = android
  ? new (await import('@midscene/android')).AndroidDevice(DEVICE_ID)
  : new (await import('@midscene/ios')).IOSDevice({ wdaHost: '127.0.0.1', wdaPort: 8100 });

const adb = (...args) => execFileSync('adb', ['-s', DEVICE_ID, ...args], { encoding: 'utf8' });
const sim = (...args) => execFileSync('xcrun', ['simctl', ...args], { encoding: 'utf8' });

async function launch(id, variant = 'base') {
  if (android) {
    adb('shell', 'am', 'force-stop', app);
    adb('shell', 'am', 'start', '-W', '-n', app + '/.MainActivity',
      '--es', 'scenario', id, '--es', 'variant', variant);
  } else sim('launch', '--terminate-running-process', DEVICE_ID, app,
    '-scenario', id, '-variant', variant);
  await sleep(1000);
}

const probe = process.argv[2] === '--ios-probe';
assert(!probe || !android);
mkdirSync('captures');
let size, sx = 1, sy = 1;
async function tap(node) {
  const x = Math.round(node.x * sx), y = Math.round(node.y * sy);
  assert(x >= 0 && y >= 0 && x < size.width && y < size.height);
  await device.inputPrimitives.pointer.tap({ x, y });
}

async function blocked(variant) {
  await launch('S06', variant);
  const initial = tree();
  assert.equal(initial.blocked_count.text, '0');
  if (variant === 'missing') assert(!initial.blocked_button);
  else {
    assert.equal(initial.blocked_button.text, 'Blocked');
    assert.equal(initial.blocked_button.enabled, false);
  }
  const start = performance.now();
  let outcome = 'lookup-timeout';
  while (performance.now() - start < fixture.deadlineMs) {
    const button = tree().blocked_button;
    const left = fixture.deadlineMs - (performance.now() - start);
    if (left <= 0) break;
    if (button) {
      try {
        await tap(button);
        outcome = 'returned';
      } catch (error) {
        console.error(error);
        outcome = 'tap-error';
      }
      break;
    }
    await sleep(Math.min(200, left));
  }
  const elapsed = Math.round(performance.now() - start);
  const count = tree().blocked_count.text;
  console.log(variant, outcome, elapsed, 'ms count', count);
  assert.equal(count, '0');
  assert.equal(outcome, 'lookup-timeout');
}

async function capture(name) {
  const bytes = Buffer.from((await device.screenshotBase64()).split(',').at(-1), 'base64');
  const png = bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  writeFileSync('captures/' + name + (png ? '.png' : '.bin'), bytes);
  assert(png, 'Non-PNG capture');
}

async function unicode(options = {}) {
  await launch('S08');
  const nodes = tree();
  await tap(nodes.unicode_input);
  await sleep(500);
  await device.inputPrimitives.keyboard.typeText(fixture.input, { autoDismissKeyboard: false, ...options });
  await tap(nodes.unicode_save);
  await sleep(1000);
  const saved = tree();
  const text = saved.unicode_value?.text === fixture.input;
  const bytes = saved.unicode_bytes?.text === Buffer.from(fixture.input).toString('hex');
  console.log('S08 text', text, 'bytes', bytes);
  if (!bytes) {
    const hex = saved.unicode_bytes?.text;
    console.log('saved code points', hex ? Array.from(Buffer.from(hex, 'hex').toString(),
      c => c.codePointAt(0).toString(16)).join(' ') : 'unavailable');
  }
  assert(text && bytes);
}

async function check(name, fn) {
  console.log('START', name);
  let status = 0;
  try {
    await fn();
    console.log('PASS', name);
  } catch (error) {
    console.error(error);
    process.exitCode = status = 1;
  }
  appendFileSync('captures/status.txt', name + ' ' + status + '\n');
}

try {
  await device.connect();
  size = await device.size();
  if (android) {
    const screen = await device.getScreenSize();
    const [w, h] = (screen.override || screen.physical).split('x').map(Number);
    sx = size.width / w;
    sy = size.height / h;
  }
  if (probe) {
    await check('WDA-quality', async () => {
      await device.runWdaRequest('POST', '/appium/settings', { settings: { screenshotQuality: 0 } });
      const settings = await device.runWdaRequest('GET', '/appium/settings');
      assert.equal((settings.value ?? settings).screenshotQuality, 0);
    });
  } else for (const variant of ['missing', 'disabled']) {
    await check('S06-' + variant, () => blocked(variant));
  }
  for (const variant of ['base', 'color', 'shift']) {
    await check('S07-' + variant, async () => {
      await launch('S07', variant);
      await capture('S07-' + variant);
      if (variant === 'base') await capture('S07-base-repeat');
    });
  }
  await check('S07-check', () => execFileSync(process.execPath,
    [import.meta.dirname + '/../compare-s07.mjs', 'captures'], { stdio: 'inherit' }));
  await check('S08', unicode);
  if (probe) await check('S08-sequential', () => unicode({ inputStrategy: 'sequential' }));
} finally {
  await device.destroy();
}
