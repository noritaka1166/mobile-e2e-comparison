import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const tools = ['appium','maestro','mobilewright','e2e']

// Exercise the real shell runner in an isolated tree without contacting a device.
test('CI status and per-case logs survive a failing first case', async t => {
  mkdirSync(root + 'artifacts', { recursive: true })
  const dir = mkdtempSync(root + 'artifacts/mock-ci-')
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const bin = dir + '/tests/node_modules/.bin'
  for (const path of [bin,dir + '/apps/fixtures',...tools.map(tool => dir + '/tests/' + tool)]) {
    mkdirSync(path, { recursive: true })
  }
  for (const file of ['tests/run-scenarios.sh','apps/fixtures/baseline-v1.json']) {
    copyFileSync(root + file, dir + '/' + file)
  }
  const stub = (name, body) => writeFileSync(bin + '/' + name, '#!/bin/bash\n' + body + '\n', { mode: 0o700 })
  stub('adb', 'exit 0')
  const command = 'echo "$CASE"\nif [[ "$FAIL" == "$CASE" ]]; then exit 5; fi\nexit 0'
  stub('node', 'if [[ "$1" != scenarios.mjs ]]; then exec "$REAL_NODE" "$@"; fi\n' + command)
  for (const tool of ['maestro','mobilewright','e2e']) stub(tool, command)

  for (const tool of tools) {
    await t.test(tool, () => {
      for (const fail of ['', 'S02']) {
        const env = { ...process.env, PLATFORM: 'android', ANDROID_HOME: dir, DEVICE_ID: 'mock',
          REAL_NODE: process.execPath, MAESTRO_BIN: bin + '/maestro', FAIL: fail, SEED: '3' }
        const run = spawnSync('bash', ['tests/run-scenarios.sh',tool,'S02','S03'], { cwd: dir, env, encoding: 'utf8' })
        assert.equal(run.status, fail ? 1 : 0, run.stderr)
        const out = run.stdout.split('\n')[0]
        assert.equal(readFileSync(out + '/status.txt','utf8'), 'S02 ' + (fail ? 5 : 0) + '\nS03 0\n')
        for (const id of ['S02','S03']) assert.equal(readFileSync(out + '/' + id + '.log','utf8'), id + '\n')
      }
    })
  }
})
