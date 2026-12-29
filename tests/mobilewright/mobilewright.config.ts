import { defineConfig } from 'mobilewright'

const scenario = process.env.SCENARIO
const args = scenario ? {
  scenario,
  ...(scenario === 'S04' ? { seed: process.env.SEED! } : {}),
  ...(scenario === 'S06' || scenario === 'S07' ? { variant: process.env.VARIANT! } : {}),
} : undefined

export default defineConfig({
  platform: process.env.PLATFORM as 'android' | 'ios',
  deviceId: process.env.MOBILEWRIGHT_ID || process.env.DEVICE_ID,
  bundleId: process.env.APP_ID,
  testDir: '.',
  outputDir: process.env.RUN_OUT + '/' + process.env.CASE,
  expect: { timeout: Number(process.env.DEADLINE) },
  use: { appLaunchOptions: { args }, actionTimeout: Number(process.env.DEADLINE) },
})
