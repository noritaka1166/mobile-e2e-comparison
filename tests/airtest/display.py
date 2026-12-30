"""S10 on one already configured, dedicated display. Never recalibrate here."""
import os
from pathlib import Path
import sys
import traceback

import login as ui
from scenarios import require, select, TARGET


def main():
    rows = Path(os.environ['AIRTEST_ROWS']).resolve()
    require(rows.is_relative_to(Path('artifacts').resolve()) and ui.REF != ui.OUT,
            'Supply reference directories under artifacts')
    for key in ('login_user', 'login_code', 'login_submit', 'home_title', 'login_error'):
        require((ui.REF / (key + '.png')).is_file(), 'Missing reference ' + key)
    require((rows / ('row_%03d.png' % TARGET)).is_file(), 'Missing list reference')
    ui.OUT.mkdir(parents=True, exist_ok=True)
    failed = False
    with (ui.OUT / 'status.txt').open('x') as status:
        ui.connect()
        for case, action, args in [('code', ui.verify, (True,)),
                                   ('invalidCode', ui.verify, (False,)),
                                   ('S05', select, (TARGET, rows))]:
            print('BEGIN', case)
            try:
                action(*args)
            except Exception as exc:
                traceback.print_exc()
                print(case, 'failed', type(exc).__name__, file=status, flush=True)
                failed = True
            else:
                print(case, 'passed', file=status, flush=True)
    return int(failed)


if __name__ == '__main__':
    sys.exit(main())
