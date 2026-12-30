import { spawnSync } from 'node:child_process'
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const { PLATFORM, DEVICE_ID } = process.env
const tool = process.argv[2]
if (!['android','ios'].includes(PLATFORM) || !DEVICE_ID) throw Error('Set PLATFORM and DEVICE_ID')
if (!['appium','maestro','mobilewright','e2e'].includes(tool)) throw Error('Specify a framework')
mkdirSync('artifacts/paired', { recursive: true })
const dir = mkdtempSync('artifacts/paired/' + PLATFORM + '-' + tool + '-')
console.log(dir)
const csv = dir + '/samples.csv'
writeFileSync(csv, 'platform,framework,scenario,round,position,phase,start_utc,total_ms,status,exit_code,retries\n')
let failures = 0
for (let round = 1; round <= 40; round++) {
  const phase = round <= 5 ? 'pilot' : round <= 10 ? 'warmup' : 'measured'
  const order = round % 2 ? ['S01','S05'] : ['S05','S01']
  for (const [index, scenario] of order.entries()) {
    const login = scenario === 'S01'
    const args = ['tests/run-scenarios.sh', tool, login ? 'S01-valid' : 'S05']
    const timestamp = new Date().toISOString()
    const start = process.hrtime.bigint()
    const run = spawnSync('bash', args, { encoding: 'utf8' })
    const ms = Number(process.hrtime.bigint() - start) / 1e6
    writeFileSync(dir + '/' + round + '-' + scenario + '.log', [run.stdout,run.stderr,run.error,run.signal].join('\n'))
    const [path, result, ...rest] = (run.stdout ?? '').trim().split('\n')
    const finished = [0,1].includes(run.status) && !rest.length &&
      result === (login ? 'code ' : 'S05 ') + run.status &&
      readFileSync(path + '/status.txt','utf8').trim() === result
    const status = !finished ? 'incomplete' : run.status ? 'failed' : 'passed'
    const row = [PLATFORM,tool,scenario,round,index+1,phase,timestamp,ms.toFixed(3),status,run.status,0]
    appendFileSync(csv, row.join(',') + '\n')
    console.log(row.join(','))
    if (!finished) throw Error('Incomplete attempt. Inspect ' + dir)
    if (run.status) failures++
  }
}
if (failures) console.error(failures + ' failed attempts recorded in ' + csv)
