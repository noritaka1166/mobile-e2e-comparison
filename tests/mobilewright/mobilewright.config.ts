import { defineConfig } from 'mobilewright'

export default defineConfig({
  platform: process.env.PLATFORM as 'android' | 'ios',
  deviceId: process.env.MOBILEWRIGHT_ID || process.env.DEVICE_ID,
  bundleId: process.env.APP_ID,
  testDir: '.',
  outputDir: process.env.S01_OUT + '/' + process.env.CASE,
  expect: { timeout: Number(process.env.DEADLINE) },
  use: { actionTimeout: Number(process.env.DEADLINE) },
})
