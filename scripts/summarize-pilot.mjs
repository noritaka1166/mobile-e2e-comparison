import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import fixture from '../apps/fixtures/baseline-v1.json' with { type: 'json' }

const { responseDelaysMs } = fixture
const tools = ['e2e', 'mobilewright', 'appium', 'maestro']
const isolated = process.argv[3] === '--isolated'
const [, ...lines] = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/)
const groups = new Map()
const seen = new Set()
for (const line of lines) {
  const [os, scenario, iteration, position, tool, seed, delay, timestamp, ms, status, code, retries] = line.split(',')
  assert(['android','ios'].includes(os) && scenario === 'S04' && retries === '0', line)
  assert(responseDelaysMs[seed] === Number(delay) && Number(seed)+1 === Number(iteration), line)
  assert(tools.includes(tool) && (isolated ? position === '1' :
    +position >= 1 && +position <= 4 && tools[(Number(position)-1+Number(seed))%4] === tool), line)
  assert(Number.isFinite(Date.parse(timestamp)) && Number.isFinite(+ms) && +ms > 0, line)
  assert((status === 'passed' && code === '0') || (status === 'failed' && code === '1'), line)
  const key = os + '/' + tool
  assert(!seen.has(key + '/' + seed), line)
  seen.add(key + '/' + seed)
  if (!groups.has(key)) groups.set(key, [])
  if (status === 'passed') groups.get(key).push(+ms / 1000)
}
assert(lines.length && lines.length === groups.size * responseDelaysMs.length)
for (const os of new Set(lines.map(line => line.split(',')[0]))) {
  for (const tool of tools) {
    const times = groups.get(os + '/' + tool).sort((a,b) => a-b)
    const n = times.length
    const mean = times.reduce((a,b) => a+b,0) / n
    const sd = n > 1 ? Math.sqrt(times.reduce((a,b) => a+(b-mean)**2,0)/(n-1)) : NaN
    const rank = q => times[Math.ceil(q*n)-1]
    const stats = [rank(.5),rank(.95),times[0],times.at(-1),mean,sd]
    console.log('|', [os, tool, n, responseDelaysMs.length-n, ...stats.map(x => Number.isFinite(x) ? x.toFixed(2) : '—')].join(' | '), '|')
  }
}
