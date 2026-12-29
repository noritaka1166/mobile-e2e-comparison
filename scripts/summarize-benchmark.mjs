import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import fixture from '../apps/fixtures/baseline-v1.json' with { type: 'json' }

const header = 'platform,scenario,iteration,position,framework,seed,delay_ms,start_utc,total_ms,status,exit_code,retries,phase'
const tools = ['mobilewright', 'appium', 'maestro', 'e2e']
const groups = new Map()
for (const path of process.argv.slice(2)) {
  const [title, ...lines] = readFileSync(path, 'utf8').trim().split(/\r?\n/)
  assert.equal(title, header)
  for (const line of lines) {
    const fields = line.split(',')
    assert.equal(fields.length, 13)
    const [os, scenario, iteration, position, tool, seed, delay, start, ms, status, code, retries, phase] = fields
    assert(['android','ios'].includes(os) && tools.includes(tool), line)
    assert(scenario === 'S04' && retries === '0' && position === '1', line)
    assert(Number.isFinite(Date.parse(start)) && Number.isFinite(+ms) && +ms > 0, line)
    assert((status === 'passed' && code === '0') || (status === 'failed' && code === '1'), line)
    const key = os + '/' + tool
    if (!groups.has(key)) groups.set(key, [])
    const group = groups.get(key)
    const i = group.length
    assert.equal(+iteration, i+1, line)
    assert.equal(phase, i === 0 ? 'first' : i < 6 ? 'warmup' : 'measured', line)
    assert.equal(+seed, i === 0 ? 0 : (i-1)%5, line)
    assert.equal(+delay, fixture.responseDelaysMs[seed], line)
    group.push({ phase, seed, status, seconds: +ms/1000 })
  }
}
function stats(rows) {
  const values = rows.filter(r => r.status === 'passed').map(r => r.seconds).sort((a,b) => a-b)
  const n = values.length
  const mean = values.reduce((a,b) => a+b,0) / n
  const sd = n > 1 ? Math.sqrt(values.reduce((a,b) => a+(b-mean)**2,0)/(n-1)) : NaN
  const rank = q => values[Math.ceil(q*n)-1]
  const summary = [rank(.5),rank(.95),values[0],values.at(-1),mean,sd]
  return [n, rows.length-n, ...summary.map(x => Number.isFinite(x) ? x.toFixed(2) : '—')]
}
const output = []
for (const phase of ['measured','first','warmup']) {
  output.push('## ' + { measured:'Measured commands', first:'First command', warmup:'Warm-up commands' }[phase], '',
    '| OS | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  for (const os of ['android','ios']) {
    for (const tool of tools) {
      const group = groups.get(os + '/' + tool)
      assert.equal(group?.length, 36, os + '/' + tool)
      const rows = group.filter(r => r.phase === phase)
      output.push('| ' + [os,tool,...stats(rows)].join(' | ') + ' |')
    }
  }
  output.push('')
}
console.log(output.join('\n').trimEnd())
