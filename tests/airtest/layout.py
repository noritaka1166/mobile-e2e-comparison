"""S18 reuses the S01 templates and checks without calibration."""
import sys
import traceback
import login as ui

if ui.REF == ui.OUT:
    raise SystemExit('Supply OUTPUT and the original S01 reference directory')
for key in ('login_user', 'login_code', 'login_submit', 'home_title', 'login_error'):
    if not (ui.REF / (key + '.png')).is_file():
        raise SystemExit('Missing reference ' + key)
ui.OUT.mkdir(parents=True, exist_ok=True)
ui.connect()
failed = False
with (ui.OUT / 'status.txt').open('x') as status:
    for name, valid in [('code', True), ('invalidCode', False)]:
        try:
            ui.verify(valid)
        except Exception:
            traceback.print_exc()
            failed = True
            print(name, 1, file=status, flush=True)
        else:
            print(name, 0, file=status, flush=True)
sys.exit(int(failed))
