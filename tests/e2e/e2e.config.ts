import { mobile } from '@e2e-dev/mobile'

const scenario = process.env.SCENARIO
const args = scenario ? { scenario, ...(scenario === 'S04' ? { seed: process.env.SEED! } : {}) } : undefined

export default {
  tests: '*.e2e.ts',
  actionTimeout: Number(process.env.DEADLINE),
  assertionTimeout: Number(process.env.DEADLINE),
  targets: [{
    name: process.env.PLATFORM!,
    engine: mobile({ platform: process.env.PLATFORM as 'android' | 'ios' }),
    app: { bundleId: process.env.APP_ID!, launchArguments: args },
  }],
}
