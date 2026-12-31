"""S01 and S16 visual smoke check on a dedicated, empty benchmark device."""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
import traceback
import xml.etree.ElementTree as ET

import cv2
from airtest.core.api import assert_equal, init_device, Template, wait
from airtest.core.settings import Settings

APP = 'org.mobilee2e.benchmark'
FIXTURE = json.loads(Path('apps/fixtures/baseline-v1.json').read_text())
LOGIN = FIXTURE['login']
DEVICE = os.environ['DEVICE_ID']
PLATFORM = os.environ['PLATFORM']
OUT = Path(sys.argv[1]).resolve()
if PLATFORM not in ('android', 'ios') or not OUT.is_relative_to(Path('artifacts').resolve()):
    raise ValueError('Use android or ios and an output directory under artifacts/')
REF = Path(sys.argv[2]).resolve() if len(sys.argv) == 3 else OUT
if len(sys.argv) not in (2, 3) or not REF.is_relative_to(Path('artifacts').resolve()):
    raise ValueError('Usage: login.py OUTPUT [S01_REFERENCE_DIRECTORY]')
ANDROID = PLATFORM == 'android'
ADB = ['adb', '-s', DEVICE]
SIM = ['xcrun', 'simctl']
Settings.CVSTRATEGY = ['tpl']


def run(*args):
    return subprocess.check_output(args, text=True, timeout=30)


def launch(control=False):
    if ANDROID:
        run(*ADB, 'shell', 'am', 'force-stop', APP)
        run(*ADB, 'shell', 'am', 'start', '-W', '-n', APP + '/.MainActivity',
            *(['--es', 'scenario', 'S16'] if control else []))
    else:
        run(*SIM, 'launch', '--terminate-running-process', DEVICE, APP,
            *(['-scenario', 'S16'] if control else []))
    time.sleep(1)


def hierarchy():
    if ANDROID:
        xml = run(*ADB, 'exec-out', 'uiautomator', 'dump', '/dev/tty')
        xml = xml[:xml.index('</hierarchy>') + len('</hierarchy>')]
    else:
        xml = dev.driver.source()
    return ET.fromstring(xml)


def tree(root=None):
    result = {}
    for node in (hierarchy() if root is None else root).iter():
        if ANDROID:
            key = node.get('resource-id', '').removeprefix(APP + ':id/')
            if not key:
                continue
            box = tuple(map(int, re.findall(r'-?\d+', node.get('bounds'))))
            value = node.get('text')
        else:
            key = node.get('name')
            if not key or node.get('visible') != 'true':
                continue
            x, y, w, h = (float(node.get(k)) for k in ('x', 'y', 'width', 'height'))
            box = tuple(round(v / dev.touch_factor) for v in (x, y, x+w, y+h))
            value = node.get('label')
        result[key] = (box, value)
    return result


def check_result(nodes, valid):
    key, expected = ('home_title', 'Home') if valid else ('login_error', 'Invalid code')
    if nodes.get(key, (None, None))[1] != expected:
        raise AssertionError('Missing or incorrect ' + key)
    if ('login_error' if valid else 'home_title') in nodes:
        raise AssertionError('Unexpected opposite outcome')


def snapshot(name):
    frame = dev.snapshot()
    if frame is None or not cv2.imwrite(str(OUT / (name + '.png')), frame):
        raise RuntimeError('Capture failed')
    return frame


def record(frame, nodes, keys):
    for key in keys:
        (x, y, right, bottom), _ = nodes[key]
        if not (0 <= x < right <= frame.shape[1] and 0 <= y < bottom <= frame.shape[0]):
            raise ValueError('Invalid reference bounds: ' + key)
        if not cv2.imwrite(str(OUT / (key + '.png')), frame[y:bottom, x:right]):
            raise RuntimeError('Template write failed')


def enter(valid, locate):
    for key, value in [('login_user', LOGIN['user']),
                       ('login_code', LOGIN['code' if valid else 'invalidCode'])]:
        dev.touch(locate(key))
        time.sleep(0.5)
        dev.text(value, enter=False)
    dev.touch(locate('login_submit'))
    time.sleep(1)


def calibrate():
    for valid in [True, False]:
        launch()
        nodes = tree()
        if valid:
            record(snapshot('start'), nodes, ['login_user', 'login_code', 'login_submit'])

        def center(key):
            (x, y, right, bottom), _ = nodes[key]
            return ((x+right)//2, (y+bottom)//2)

        enter(valid, center)
        result = tree()
        check_result(result, valid)
        record(snapshot('reference-' + str(valid)), result,
               ['home_title' if valid else 'login_error'])


def template(key):
    return Template(str(REF / (key + '.png')), threshold=0.95)


def match(key):
    return wait(template(key), timeout=FIXTURE['deadlineMs']/1000, interval=0.5)


def verify(valid, control=False):
    launch(control)
    enter(valid, match)
    expected, opposite = ('home_title', 'login_error') if valid else ('login_error', 'home_title')
    match(expected)
    frame = snapshot('final-' + str(valid))
    if not template(expected).match_in(frame) or template(opposite).match_in(frame):
        raise AssertionError('Ambiguous or missing visual outcome')
    result = tree()
    check_result(result, valid)
    return result


def connect(wda_url='http://127.0.0.1.:8100/'):
    global dev
    if ANDROID:
        dev = init_device('Android', DEVICE, adb_path=shutil.which('adb'),
                          cap_method='ADBCAP', touch_method='ADBTOUCH', ime_method='ADBIME')
    else:
        # Use a running simulator WDA HTTP service, avoiding USB device discovery.
        dev = init_device('IOS', wda_url, cap_method='WDACAP')
    return dev


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    with (OUT / 'cases.txt').open('x') as status:
        connect()
        if REF != OUT:
            result = verify(True, control=True)
            print('S16 Home verified', file=status, flush=True)
            assert_equal(result['home_title'][1], 'Wrong home', 'S16 deliberate mismatch')
            sys.exit(0)
        calibrate()
        print('calibration passed', file=status, flush=True)
        failed = False
        for valid in [True, False]:
            case = 'code' if valid else 'invalidCode'
            try:
                verify(valid)
            except Exception:
                traceback.print_exc()
                print(case, 'failed', file=status, flush=True)
                failed = True
            else:
                print(case, 'passed', file=status, flush=True)
        sys.exit(int(failed))
