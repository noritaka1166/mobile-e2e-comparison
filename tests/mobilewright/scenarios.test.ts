import { test, expect } from '@mobilewright/test'

const scenario = process.env.SCENARIO ?? 'unselected scenario'
test(scenario, async ({ screen }) => {
  const byId = (id: string) => screen.getByTestId(id)
  async function check(id: string, text: string) {
    await expect(byId(id)).toBeVisible()
    await expect(byId(id)).toHaveText(text)
  }
  switch (scenario) {
    case 'S12':
      if (process.env.VARIANT !== 'recover') {
        await check('permission_status', 'Ready')
        await byId('permission_request').tap()
        await screen.getByText(new RegExp(process.env.CHOICE!)).tap()
      }
      await check('permission_status', process.env.EXPECTED!)
      break
    case 'S11':
      await byId('hybrid_open').tap()
      await screen.getByText(/^Blue$/).tap()
      await screen.getByText(/^Submit$/).tap()
      await check('hybrid_result', 'Saved blue')
      break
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
    case 'S06': {
      const button = byId('blocked_button')
      await check('blocked_count', '0')
      if (process.env.VARIANT === 'missing') await expect(button).toHaveCount(0)
      else {
        await expect(button).toBeVisible()
        await expect(button).toBeDisabled()
      }
      const start = performance.now()
      let returned = false
      try {
        await button.tap()
        returned = true
      } finally {
        console.log('S06 tap', returned ? 'returned' : 'threw', Math.round(performance.now() - start), 'ms')
        await check('blocked_count', '0')
        console.log('S06 count verified')
      }
      throw new Error('S06 tap returned without an error')
    }
    case 'S07': {
      await expect(byId('visual_panel')).toBeVisible()
      const path = process.env.RUN_OUT + '/' + process.env.CASE
      await screen.screenshot({ path: path + '.png' })
      if (process.env.VARIANT === 'base') await screen.screenshot({ path: path + '-repeat.png' })
      break
    }
    case 'S08':
      await byId('unicode_input').fill(process.env.SAMPLE!)
      await byId('unicode_save').tap()
      await check('unicode_bytes', process.env.HEX!)
      await check('unicode_value', process.env.SAMPLE!)
      break
    case 'S16':
      await byId('login_user').fill(process.env.LOGIN_USER!)
      await byId('login_code').fill(process.env.LOGIN_CODE!)
      await byId('login_submit').tap()
      await check('home_title', 'Home')
      console.log('S16 Home verified')
      await expect(byId('home_title')).toHaveText('Wrong home')
      break
    default: throw new Error('Unknown scenario')
  }
})
