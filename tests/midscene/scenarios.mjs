import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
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

function launch(id) {
  const seed = id === 'S04' ? '3' : '0';
  if (android) {
    adb('shell', 'am', 'force-stop', app);
    adb('shell', 'am', 'start', '-W', '-n', app + '/.MainActivity',
      '--es', 'scenario', id, '--es', 'seed', seed);
    return adb('shell', 'pidof', app).trim();
  }
  return sim('launch', '--terminate-running-process', DEVICE_ID, app,
    '-scenario', id, '-seed', seed).split(':').at(-1).trim();
}

async function waitFor(key, text) {
  const start = performance.now();
  while (performance.now() - start < fixture.deadlineMs) {
    const nodes = tree();
    const elapsed = performance.now() - start;
    if (key === 'row_001') {
      console.log('initial list read', Math.round(elapsed), 'ms', 'row_001 present', Boolean(nodes[key]));
    }
    if (elapsed > fixture.deadlineMs) break;
    if (nodes[key] && (text === undefined || nodes[key].text === text)) {
      console.log('found', key, Math.round(elapsed));
      return nodes;
    }
    await sleep(200);
  }
  throw Error('Timeout ' + key);
}

let size, scaleX = 1, scaleY = 1;
async function tap(node) {
  assert(node.enabled);
  const x = Math.round(node.x * scaleX), y = Math.round(node.y * scaleY);
  assert(x >= 0 && y >= 0 && x < size.width && y < size.height);
  await device.inputPrimitives.pointer.tap({ x, y });
}

async function run(id, number) {
  const pid = launch(id);
  if (id === 'S02') {
    const nodes = await waitFor('choice_b');
    const choices = ['choice_a', 'choice_b', 'choice_c'].map(k => nodes[k]);
    const labels = choices.map(n => n.text);
    assert.deepEqual(labels, fixture.duplicateLabels);
    assert.equal(labels.filter(t => t === 'Open').length, 2);
    assert.equal(labels.filter(t => t.startsWith('Open')).length, 3);
    assert(choices[0].y < choices[1].y && choices[1].y < choices[2].y);
    await tap(nodes.choice_b);
    await waitFor('choice_result', 'B');
  } else if (id === 'S03') {
    const initial = await waitFor('delay_ready', 'Ready');
    assert.equal(initial.delay_result.text, 'Pending');
    assert(!initial.delayed_button);
    await tap((await waitFor('delayed_button')).delayed_button);
    await waitFor('delay_result', 'Done');
  } else if (id === 'S04') {
    assert.match(pid, /^\d+$/);
    await tap((await waitFor('fetch_button')).fetch_button);
    const nodes = await waitFor('fetch_result', 'Loaded');
    assert.equal(nodes.fetch_count.text, '1');
    assert(!nodes.loading);
    const logs = android ? adb('logcat', '-d', '--pid=' + pid, '-s', 'Benchmark:I')
      : sim('spawn', DEVICE_ID, 'log', 'show', '--last', '2m',
        '--predicate', 'processIdentifier == ' + pid, '--style', 'compact');
    const events = logs.match(/load(?:ing requested|ed elapsed)_ms=[\d.]+/g) ?? [];
    console.log(events);
    assert.equal(events.length, 2);
    assert.equal(events[0], 'loading requested_ms=' + fixture.responseDelaysMs[3]);
    assert.match(events[1], /^loaded elapsed_ms=/);
  } else {
    const target = String(number).padStart(3, '0');
    let nodes = await waitFor('row_001');
    const point = f => ({ x: Math.round(size.width / 2), y: Math.round(size.height * f) });
    for (let i = 0; i <= 20; i++) {
      const row = nodes['row_' + target];
      if (row && row.y * scaleY < size.height * .96) {
        console.log('swipes', i);
        await tap(row);
        const detail = await waitFor('detail_id', target);
        assert.equal(detail.detail_title.text, 'Item ' + target);
        return;
      }
      if (i === 20) throw Error('Missing row ' + target);
      await device.inputPrimitives.touch.swipe(point(.76), point(.26), { duration: 600 });
      await sleep(400);
      nodes = tree();
    }
  }
}

try {
  await device.connect();
  size = await device.size();
  if (android) {
    const screen = await device.getScreenSize();
    const [w, h] = (screen.override || screen.physical).split('x').map(Number);
    scaleX = size.width / w;
    scaleY = size.height / h;
  }
  const target = fixture.list.target;
  assert(!process.argv[2] || process.argv[2] === 'S05');
  const cases = process.argv[2] === 'S05' ? [['S05', target]]
    : [['S02'], ['S03'], ['S04'], ['S05', target], ['S05', target + 1]];
  console.log(size);
  for (const [id, n] of cases) {
    console.log('START', id, n ?? '');
    try {
      await run(id, n);
      console.log('PASS', id, n ?? '');
    } catch (error) {
      console.error(error);
      process.exitCode = 1;
    }
  }
} finally {
  await device.destroy();
}
