import assert from 'node:assert/strict'
import { request, find, visible } from './session.mjs'

const { LOGIN_USER, LOGIN_CODE, CASE } = process.env
try {
  for (const [id, text] of [['login_user', LOGIN_USER], ['login_code', LOGIN_CODE]]) {
    await request(await visible(id) + '/value', { text })
  }
  await request(await visible('login_submit') + '/click', {})
  if (CASE === 'code') await visible('home_title', 'Home')
  else {
    await visible('login_error', 'Invalid code')
    assert.equal((await find('home_title')).length, 0)
  }
  console.log('S01 passed', CASE)
} finally {
  await request('', undefined, 'DELETE')
}
