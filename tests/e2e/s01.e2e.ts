import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'

test('S01 ' + process.env.CASE, async ({ screen, app }) => {
  await app.open()
  await screen.getByTestId('login_user').fill(process.env.LOGIN_USER!)
  await screen.getByTestId('login_code').fill(process.env.LOGIN_CODE!)
  await screen.getByTestId('login_submit').tap()

  const valid = process.env.CASE === 'code'
  const result = screen.getByTestId(valid ? 'home_title' : 'login_error')
  await expect(result).toBeVisible()
  await expect(result).toHaveText(valid ? 'Home' : 'Invalid code')
  if (!valid) await expect(screen.getByTestId('home_title')).toHaveCount(0)
})
