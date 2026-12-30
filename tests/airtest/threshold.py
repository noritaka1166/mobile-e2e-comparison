"""S05 diagnostic only. Supply the original run directory after a new output path."""
import sys

from airtest.core.api import Template
import login as ui
from scenarios import launch, require, scroll, TARGET

if __name__ == '__main__':
    require(ui.REF != ui.OUT, 'Supply a separate template directory')
    ui.OUT.mkdir(parents=True, exist_ok=True)
    failed = False
    with (ui.OUT / 'threshold.csv').open('x') as log:
        print('platform,target,threshold,swipes,detail_id,detail_title,outcome', file=log)
        dev = ui.connect()
        for number in (TARGET, TARGET+1):
            target = '%03d' % number
            for threshold in (0.95, 0.99):
                template = Template(str(ui.REF / ('row_' + target + '.png')), threshold=threshold)
                launch('S05')
                for i in range(21):
                    frame = dev.snapshot()
                    point = template.match_in(frame)
                    if point:
                        dev.touch(point)
                        nodes = ui.tree()
                        actual = nodes.get('detail_id', (None, ''))[1]
                        title = nodes.get('detail_title', (None, ''))[1]
                        outcome = 'passed' if (actual, title) == (target, 'Item ' + target) else 'failed'
                        break
                    if i < 20:
                        scroll(frame)
                else:
                    actual, title, outcome = '', '', 'not-found'
                print(ui.PLATFORM, target, threshold, i, actual, title, outcome,
                      sep=',', file=log, flush=True)
                failed |= outcome != 'passed'
    sys.exit(int(failed))
