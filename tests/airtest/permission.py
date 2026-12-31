"""S12: calibrate each prompt on a fresh authorization state before matching."""
import subprocess
import time
import traceback
import login as ui


def launch(case):
    subprocess.run(['bash', 'tests/prepare-permission.sh', case], check=True)
    if ui.ANDROID:
        ui.run(*ui.ADB, 'shell', 'am', 'start', '-W', '-n', ui.APP + '/.MainActivity',
               '--es', 'scenario', 'S12')
    else:
        ui.run(*ui.SIM, 'launch', ui.DEVICE, ui.APP, '-scenario', 'S12')
    time.sleep(1)


def locate(key, expected=None):
    end = time.monotonic() + ui.FIXTURE['deadlineMs'] / 1000
    while time.monotonic() < end:
        root = ui.hierarchy()
        for item in root.iter():
            title = item.get('text' if ui.ANDROID else 'label', '').lower().replace('’', "'")
            action = {'while using the app': 'allow', 'allow while using app': 'allow',
                      "アプリの使用中は許可": "allow", "許可しない": "deny",
                      "don't allow": 'deny'}.get(title)
            if action:
                if ui.ANDROID:
                    item.set('resource-id', ui.APP + ':id/' + action)
                else:
                    item.set('name', action)
        nodes = ui.tree(root)
        if time.monotonic() > end:
            break
        if key in nodes and (expected is None or nodes[key][1] == expected):
            return nodes
        time.sleep(.2)
    raise TimeoutError((key, expected))


def prompt(case, calibration):
    launch(case)
    locate('permission_status', 'Ready')
    for key in ('permission_request', case):
        print(case, 'calibrate' if calibration else 'match', key, flush=True)
        if calibration:
            nodes = locate(key)
            time.sleep(.4)
            ui.record(ui.snapshot('reference-' + key), nodes, [key])
            (x, y, r, b), _ = nodes[key]
            point = ((x+r)//2, (y+b)//2)
        else:
            point = ui.match(key)
        ui.dev.touch(point)
        time.sleep(.6)
    locate('permission_status', 'Granted' if case == 'allow' else 'Denied')


if ui.REF != ui.OUT:
    raise SystemExit('Usage: permission.py NEW_OUTPUT_DIRECTORY')
ui.OUT.mkdir(parents=True, exist_ok=False)
# Airtest treats literal 127.0.0.1 as USB. Use a numeric HTTP loopback alias.
ui.connect(wda_url='http://127.0.0.01:8100/')
failed = False
with (ui.OUT / 'status.txt').open('x') as status:
    for case in ('allow', 'deny', 'recover'):
        stage = 'check'
        try:
            if case == 'recover':
                launch(case)
                locate('permission_status', 'Granted')
            else:
                stage = 'calibration'
                prompt(case, True)
                stage = 'check'
                prompt(case, False)
        except Exception:
            traceback.print_exc()
            print(case, stage, 1, file=status, flush=True)
            failed = True
        else:
            print(case, stage, 0, file=status, flush=True)
raise SystemExit(int(failed))
