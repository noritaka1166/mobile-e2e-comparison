"""S11: calibrate controls from XML, then use images on a new launch."""
import time
import login as ui


def launch():
    if ui.ANDROID:
        ui.run(*ui.ADB, 'shell', 'am', 'force-stop', ui.APP)
        ui.run(*ui.ADB, 'shell', 'am', 'start', '-W', '-n', ui.APP + '/.MainActivity',
               '--es', 'scenario', 'S11')
    else:
        ui.run(*ui.SIM, 'launch', '--terminate-running-process', ui.DEVICE,
               ui.APP, '-scenario', 'S11')
    time.sleep(1)


def locate(key):
    deadline = time.monotonic() + ui.FIXTURE['deadlineMs'] / 1000
    while time.monotonic() < deadline:
        root = ui.hierarchy()
        for item in root.iter():
            title = (item.get('text') or item.get('content-desc')) if ui.ANDROID else item.get('label')
            if title in ('Blue', 'Submit'):
                if ui.ANDROID:
                    item.set('resource-id', ui.APP + ':id/' + title)
                else:
                    item.set('name', title)
        nodes = ui.tree(root)
        if time.monotonic() > deadline:
            break
        if key in nodes:
            return nodes
        time.sleep(.2)
    raise TimeoutError(key)


def exercise(calibrate):
    launch()
    for key in ('hybrid_open', 'Blue', 'Submit', 'hybrid_result'):
        print('calibrate' if calibrate else 'test', key, flush=True)
        if calibrate:
            nodes = locate(key)
            ui.record(ui.snapshot('reference-' + key), nodes, [key])
            (x, y, r, b), _ = nodes[key]
            point = ((x+r)//2, (y+b)//2)
        else:
            point = ui.match(key)
        if key == 'hybrid_result':
            if locate(key)[key][1] != 'Saved blue':
                raise AssertionError('Incorrect color')
        else:
            ui.dev.touch(point)
            time.sleep(.5)


if ui.REF != ui.OUT:
    raise SystemExit('Usage: hybrid.py NEW_OUTPUT_DIRECTORY')
ui.OUT.mkdir(parents=True, exist_ok=False)
ui.connect()
exercise(True)
exercise(False)
print('PASS S11')
