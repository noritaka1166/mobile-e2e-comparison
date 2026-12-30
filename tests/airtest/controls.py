"""S06, S07 and S08 on a disposable virtual device."""
import os
import subprocess
import sys
import time
import traceback

from airtest.core.error import TargetNotFoundError
import login as ui
from scenarios import launch, require, expect, capture

def start(case, variant="base"):
    launch(case, variant)
    time.sleep(1)  # Same launch settling interval as S01, outside the S06 timer.


def blocked(variant):
    start('S06', variant)
    root = ui.hierarchy()
    nodes = ui.tree(root)
    expect(nodes, 'blocked_count', '0')
    if variant == 'missing':
        require('blocked_button' not in nodes, 'Unexpected button')
    else:
        expect(nodes, 'blocked_button', 'Blocked')
        key = 'resource-id' if ui.ANDROID else 'name'
        target = ui.APP + ':id/blocked_button' if ui.ANDROID else 'blocked_button'
        flags = [node.get('enabled') for node in root.iter() if node.get(key) == target]
        require(flags == ['false'], 'Expected one disabled button')
    started = time.monotonic()
    try:
        ui.dev.touch(ui.match('blocked_button'))
        outcome = 'returned'
    except TargetNotFoundError:
        outcome = 'lookup-timeout'
    elapsed = round((time.monotonic() - started) * 1000)
    count = ui.tree()['blocked_count'][1]
    print('S06', variant, outcome, elapsed, 'ms count', count)
    require(count == '0', 'Unexpected activation')
    require(outcome == 'lookup-timeout', 'Tap returned without an error')


def visual(variant):
    start('S07', variant)
    require('visual_panel' in ui.tree(), 'Missing visual panel')
    ui.snapshot('S07-' + variant)
    if variant == 'base':
        ui.snapshot('S07-base-repeat')


def unicode_input(calibrate=True):
    if calibrate:
        start('S08')
        capture('S08', ['unicode_input', 'unicode_save'])
    start('S08')
    ui.dev.touch(ui.match('unicode_input'))
    time.sleep(0.5)
    sample = ui.FIXTURE['input']
    ui.dev.text(sample, enter=False)
    ui.dev.touch(ui.match('unicode_save'))
    nodes = ui.tree()
    visible = nodes.get('unicode_value', (None, None))[1] == sample
    exact = nodes.get('unicode_bytes', (None, None))[1] == sample.encode().hex()
    print('S08 exact text', visible, 'exact bytes', exact)
    require(visible and exact, 'Unicode text or UTF-8 bytes differ')


def main():
    require(ui.OUT == ui.REF, 'Specify a new output directory only')
    ui.OUT.mkdir(parents=True, exist_ok=True)
    with (ui.OUT / 'status.txt').open('x') as status:
        ui.connect()
        def case(name, action, *args, **kwargs):
            try:
                action(*args, **kwargs)
                code = 0
            except Exception:
                traceback.print_exc()
                code = 1
            print(name, code, file=status, flush=True)
            return code

        start('S06', 'disabled')
        capture('S06', ['blocked_button'])
        errors = sum(case('S06-' + v, blocked, v) for v in ('missing', 'disabled'))
        if not ui.ANDROID:
            ui.dev.driver.appium_settings({'screenshotQuality': 0})
        errors += sum(case('S07-' + v, visual, v) for v in ('base', 'color', 'shift'))
        errors += case('S07-check', subprocess.run,
                       ['node', 'tests/compare-s07.mjs', str(ui.OUT)], check=True)
        errors += case('S08', unicode_input)
        if ui.ANDROID and os.getenv('AIRTEST_YOSEMITE') == '1':
            ui.dev.ime_method = 'YOSEMITEIME'
            errors += case('S08-yosemite', unicode_input, False)
        return int(errors != 0)


if __name__ == '__main__':
    sys.exit(main())
