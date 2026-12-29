import { test, expect } from '@mobilewright/test'

const scenario = process.env.SCENARIO!
test(scenario, async ({ screen }) => {
  const byId = (id: string) => screen.getByTestId(id)
  async function check(id: string, text: string) {
    await expect(byId(id)).toBeVisible()
    await expect(byId(id)).toHaveText(text)
  }
  switch (scenario) {
    case 'S02':
      await expect(screen.getByRole('button', { name: /^Open$/ })).toHaveCount(2)
      await expect(screen.getByRole('button', { name: /^Open/ })).toHaveCount(3)
      await expect(byId('choice_b')).toBeEnabled()
      await screen.getByRole('button', { name: /^Open$/ }).nth(1).tap()
      await check('choice_result', 'B')
      break
    case 'S03':
      await check('delay_ready', 'Ready')
      await byId('delayed_button').tap()
      await check('delay_result', 'Done')
      break
    case 'S04':
      await byId('fetch_button').tap()
      await check('fetch_result', 'Loaded')
      await expect(byId('loading')).toHaveCount(0)
      await check('fetch_count', '1')
      break
    case 'S05': {
      const number = process.env.TARGET!
      const row = byId('row_' + number)
      await row.scrollIntoViewIfNeeded({ maxSwipes: 20 })
      await row.tap()
      await check('detail_id', number)
      await check('detail_title', 'Item ' + number)
      break
    }
    default: throw new Error('Unknown scenario')
  }
})
