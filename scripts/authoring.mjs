import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const ref = process.argv[2] ?? 'HEAD'
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const revision = git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim()
const files = git('ls-tree', '-r', '--name-only', revision, '--', 'tests').trim().split('\n')
const rows = []
for (const path of files) {
  const [, folder, name] = path.split('/')
  const shared = ['run-s01.sh','run-s10.sh','run-scenarios.sh','compare-s07.mjs'].includes(folder)
  if (!shared && !['appium','maestro','mobilewright','e2e'].includes(folder)) continue
  if (!/^tests\/[\w./-]+$/.test(path)) throw Error('Unexpected path ' + path)
  const scope = shared ? 'harness' : name.startsWith('s01.') ? 'login' :
    name === 'session.mjs' || name.endsWith('.config.ts') ? 'setup' : 'other'
  const source = git('show', revision + ':' + path)
  const lines = source.split(/\r?\n/).filter(line => line.trim())
  const hits = value => lines.filter(line => line.includes(value)).length
  rows.push([revision, shared ? 'shared' : folder, scope, path, lines.length,
    [...source.replace(/\s/g,'')].length, hits('login_submit'), hits('home_title'), hits('org.mobilee2e.benchmark')])
}
if (!rows.length) throw Error('No test sources at ' + revision)
console.log('revision,framework,scope,path,nonblank_lines,nonspace_chars,login_submit_lines,home_title_lines,app_id_lines')
for (const row of rows) console.log(row.join(','))
