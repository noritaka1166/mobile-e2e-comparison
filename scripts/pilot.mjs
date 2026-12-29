import { spawnSync } from 'node:child_process'
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const { PLATFORM, DEVICE_ID } = process.env
if (!['android', 'ios'].includes(PLATFORM) || !DEVICE_ID) throw Error('Set PLATFORM and DEVICE_ID')
const tools = ['e2e', 'mobilewright', 'appium', 'maestro']
const selected = process.argv[2]
if (selected !== undefined && !tools.includes(selected)) throw Error('Unknown framework')
const { responseDelaysMs } = JSON.parse(readFileSync('apps/fixtures/baseline-v1.json'))
mkdirSync('artifacts/pilot', { recursive: true })
const dir = mkdtempSync('artifacts/pilot/' + PLATFORM + '-')
console.log(dir)
const csv = dir + '/samples.csv'
writeFileSync(csv, 'platform,scenario,iteration,position,framework,seed,delay_ms,start_utc,total_ms,status,exit_code,retries\n')
for (const [seed, delay] of responseDelaysMs.entries()) {
  for (let index = 0; index < (selected ? 1 : tools.length); index++) {
    const tool = selected ?? tools[(index + seed) % tools.length]
    const timestamp = new Date().toISOString()
    const start = process.hrtime.bigint()
    const run = spawnSync('bash', ['tests/run-scenarios.sh', tool, 'S04'], {
      env: { ...process.env, SEED: String(seed) }, encoding: 'utf8'
    })
    const ms = Number(process.hrtime.bigint() - start) / 1e6
    writeFileSync(dir + '/' + seed + '-' + tool + '.log', [run.stdout,run.stderr,run.error,run.signal].join('\n'))
    const finished = run.status !== null && /^S04 \d+$/m.test(run.stdout)
    const status = !finished ? 'incomplete' : run.status === 0 ? 'passed' : 'failed'
    const row = [PLATFORM,'S04',seed+1,index+1,tool,seed,delay,timestamp,ms.toFixed(3),status,run.status,0]
    appendFileSync(csv, row.join(',') + '\n')
    console.log(row.join(','))
    if (!finished) throw Error('Incomplete run. Inspect ' + dir)
    if (run.status) process.exitCode = 1
  }
}
