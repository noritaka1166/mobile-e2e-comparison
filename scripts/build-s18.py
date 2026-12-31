"""Build a separate login layout without modifying the baseline source or outputs."""
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
platform = sys.argv[1] if len(sys.argv) == 2 else ''
if platform not in ('android', 'ios'):
    raise SystemExit('Usage: python3 scripts/build-s18.py android|ios')
work = root / 'artifacts/s18'
src = work / 'apps' / platform
src.mkdir(parents=True, exist_ok=True)
inputs = {
    'android': ('MainActivity.kt', 'AndroidManifest.xml'),
    'ios': ('Benchmark.swift', 'Info.plist'),
}
for filename in ('build.sh', *inputs[platform]):
    shutil.copy2(root / 'apps' / platform / filename, src)
fixtures = work / 'apps/fixtures'
fixtures.mkdir(exist_ok=True)
for asset in ('baseline-v1.json', 'hybrid.html'):
    shutil.copy2(root / 'apps/fixtures' / asset, fixtures)
if platform == 'android':
    path = src / 'MainActivity.kt'
    anchor = '    private fun login() {'
    change = '        page.setPadding(dp(48), dp(48), dp(48), dp(48))'
else:
    path = src / 'Benchmark.swift'
    anchor = '    private func login(_ spec: Fixture.Login) {'
    change = """        stack.isLayoutMarginsRelativeArrangement = true
        stack.insetsLayoutMarginsFromSafeArea = false
        stack.layoutMargins = UIEdgeInsets(top: 0, left: 32, bottom: 0, right: 32)"""
source = path.read_text()
if source.count(anchor) != 1:
    raise SystemExit('Expected exactly one login implementation')
path.write_text(source.replace(anchor, anchor + '\n' + change))
subprocess.run(['bash', str(src / 'build.sh')], cwd=work, check=True)
