import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stats } from './stats.mjs'

const tools = ['appium','e2e','mobilewright','maestro']
const groups = new Map()
const header = 'platform,framework,scenario,round,position,phase,start_utc,total_ms,status,exit_code,retries'
for (const file of process.argv.slice(2)) {
  const [title,...lines] = readFileSync(file,'utf8').trim().split(/\r?\n/)
  assert.equal(title, header)
  for (const line of lines) {
    const fields = line.split(',')
    assert.equal(fields.length, 11)
    const [os,tool,scenario,round,position,phase,start,ms,status,code,retries] = fields
    assert(['android','ios'].includes(os) && tools.includes(tool), line)
    assert(Number.isFinite(Date.parse(start)) && Number.isFinite(+ms) && +ms > 0, line)
    assert(retries === '0' && ((status === 'passed' && code === '0') || (status === 'failed' && code === '1')), line)
    const key = os + '/' + tool
    if (!groups.has(key)) groups.set(key, [])
    const group = groups.get(key)
    const i = group.length
    assert.equal(+round, 1 + Math.floor(i/2), line)
    assert.equal(+position, 1 + i%2, line)
    assert.equal(scenario, (+round + +position)%2 ? 'S05' : 'S01', line)
    assert.equal(phase, i < 10 ? 'pilot' : i < 20 ? 'warmup' : 'measured', line)
    group.push({ phase, scenario, status, seconds: +ms/1000 })
  }
}
const output = []
for (const phase of ['measured','pilot','warmup']) {
  output.push('## ' + { measured:'Measured commands', pilot:'Pilot', warmup:'Warm-up' }[phase], '',
    '| OS | Case | Tool | Passed | Failed | P50 | P95 | Min | Max | Mean | SD |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  for (const os of ['android','ios']) {
    for (const scenario of ['S01','S05']) {
      for (const tool of tools) {
        const group = groups.get(os + '/' + tool)
        assert.equal(group?.length, 80, os + '/' + tool)
        const rows = group.filter(r => r.phase === phase && r.scenario === scenario)
        output.push('| ' + [os,scenario,tool,...stats(rows)].join(' | ') + ' |')
      }
    }
  }
  output.push('')
}
console.log(output.join('\n').trimEnd())
