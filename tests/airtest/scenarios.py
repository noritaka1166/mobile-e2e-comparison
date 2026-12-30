"""Airtest S02–S05. Use the same dedicated-device environment as login.py."""
import os
import re
import sys
import time
import traceback

from airtest.core.api import Template
import login as ui

OUT = ui.OUT
SEED = 3
TARGET = ui.FIXTURE['list']['target']
TIMEOUT = ui.FIXTURE['deadlineMs'] / 1000


def require(condition, reason):
    if not condition:
        raise AssertionError(reason)


def launch(case, variant="base"):
    seed = SEED if case == 'S04' else 0
    if ui.ANDROID:
        ui.run(*ui.ADB, 'shell', 'am', 'force-stop', ui.APP)
        ui.run(*ui.ADB, 'shell', 'am', 'start', '-W', '-n', ui.APP + '/.MainActivity',
               '--es', 'scenario', case, '--es', 'seed', str(seed), '--es', 'variant', variant)
        return ui.run(*ui.ADB, 'shell', 'pidof', ui.APP).strip()
    result = ui.run(*ui.SIM, 'launch', '--terminate-running-process', ui.DEVICE,
                    ui.APP, '-scenario', case, '-seed', str(seed), '-variant', variant)
    return result.split(':')[-1].strip()


def expect(nodes, key, value):
    require(key in nodes and nodes[key][1] == value, 'Expected ' + key + '=' + value)


def capture(case, keys):
    nodes = ui.tree()
    ui.record(ui.snapshot(case + '-reference'), nodes, keys)


def choices():
    launch('S02')
    capture('S02', ['choice_a'])
    launch('S02')
    root = ui.hierarchy()
    nodes = ui.tree(root)
    buttons = [n for n in root.iter() if n.get('class' if ui.ANDROID else 'type')
               == ('android.widget.Button' if ui.ANDROID else 'XCUIElementTypeButton')]
    labels = [n.get('text' if ui.ANDROID else 'label', '') for n in buttons]
    require(labels == ui.FIXTURE['duplicateLabels'] and labels.count('Open') == 2
            and sum(s.startswith('Open') for s in labels) == 3, 'Incorrect button labels')
    require(buttons[1].get('enabled') == 'true', 'Second button disabled')
    expect(nodes, 'choice_b', 'Open')
    hits = ui.template('choice_a').match_all_in(ui.snapshot('S02-buttons')) or []
    points = sorted((h['result'] for h in hits), key=lambda pt: pt[1])
    print('S02 image candidates', points)
    require(len(points) == 2, 'Expected exactly two image matches')
    for point, key in zip(points, ['choice_a', 'choice_b']):
        (x, y, r, b), _ = nodes[key]
        require(x <= point[0] < r and y <= point[1] < b, 'Wrong image match ' + key)
    ui.dev.touch(points[1])
    expect(ui.tree(), 'choice_result', 'B')


def delayed():
    launch('S03')
    time.sleep(ui.FIXTURE['buttonDelayMs']/1000 + 1)  # Calibration only
    capture('S03', ['delay_ready', 'delayed_button'])
    launch('S03')
    ui.match('delay_ready')
    start = time.monotonic()
    point = ui.match('delayed_button')
    print('S03 lookup seconds', round(time.monotonic()-start, 3))
    ui.dev.touch(point)
    expect(ui.tree(), 'delay_result', 'Done')


def fetch():
    launch('S04')
    capture('S04', ['fetch_button'])
    pid = launch('S04')
    require(pid.isdigit(), 'Missing process ID')
    ui.dev.touch(ui.match('fetch_button'))
    deadline = time.monotonic() + TIMEOUT
    while True:
        nodes = ui.tree()
        if nodes.get('fetch_result', (None, None))[1] == 'Loaded':
            break
        require(time.monotonic() < deadline, 'Response timeout')
        time.sleep(0.2)
    expect(nodes, 'fetch_count', '1')
    require('loading' not in nodes, 'Loading still present')
    if ui.ANDROID:
        logs = ui.run(*ui.ADB, 'logcat', '-d', '--pid=' + pid, '-s', 'Benchmark:I')
    else:
        logs = ui.run(*ui.SIM, 'spawn', ui.DEVICE, 'log', 'show', '--last', '2m',
                      '--predicate', 'processIdentifier == ' + pid, '--style', 'compact')
    events = re.findall(r'load(?:ing requested|ed elapsed)_ms=[\d.]+', logs)
    print('S04 events', events)
    delay = ui.FIXTURE['responseDelaysMs'][SEED]
    require(len(events) == 2 and events[0] == 'loading requested_ms=' + str(delay)
            and events[1].startswith('loaded elapsed_ms='), 'Missing loading evidence')


def scroll(frame):
    h, w = frame.shape[:2]
    ui.dev.swipe((w//2, int(h*.76)), (w//2, int(h*.26)), duration=0.6)
    time.sleep(0.7)


def calibrate_rows():
    launch('S05')
    keys = ['row_%03d' % n for n in (TARGET, TARGET+1)]
    for i in range(21):
        nodes = ui.tree()
        frame = ui.dev.snapshot()
        h, w = frame.shape[:2]
        if all(k in nodes and nodes[k][0][1] > h*.08 and nodes[k][0][3] < h*.92 for k in keys):
            for key in keys:
                (x, y, r, b), value = nodes[key]
                nodes[key] = ((x, y+8, min(r, x+w//3), b-8), value)
            ui.record(frame, nodes, keys)
            return
        if i < 20:
            scroll(frame)
    raise AssertionError('Rows not available for calibration')


def select(number, references=OUT):
    launch('S05')
    target = '%03d' % number
    template = Template(str(references / ('row_' + target + '.png')), threshold=0.99)
    for i in range(21):
        frame = ui.dev.snapshot()
        point = template.match_in(frame)
        if point:
            print('S05 row', target, 'swipes', i)
            ui.dev.touch(point)
            nodes = ui.tree()
            expect(nodes, 'detail_id', target)
            expect(nodes, 'detail_title', 'Item ' + target)
            return
        if i < 20:
            scroll(frame)
    raise AssertionError('Missing row ' + target)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    require(os.environ.get("SCENARIO") in (None, "S02", "S03", "S04", "S05"), "Unknown scenario")
    failed = False
    with (OUT / 'cases.txt').open('x') as status:
        ui.connect()
        for name, action in [('S02', choices), ('S03', delayed), ('S04', fetch),
                             ('S05-calibration', calibrate_rows),
                             ('S05', lambda: select(TARGET)), ('S05-adjacent', lambda: select(TARGET+1))]:
            if os.environ.get('SCENARIO') not in (None, name[:3]):
                continue
            try:
                action()
            except Exception:
                traceback.print_exc()
                print(name, 'failed', file=status, flush=True)
                failed = True
            else:
                print(name, 'passed', file=status, flush=True)
    sys.exit(int(failed))
