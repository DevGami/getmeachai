import test from 'node:test'
import assert from 'node:assert/strict'
import { decryptSecret, encryptSecret, isEncrypted } from '../lib/secrets.mjs'
import { usernameFromEmail, validatePayment, validateProfile, validateUsername } from '../lib/validation.mjs'

process.env.ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64')

const profile = { name: 'Asha', username: 'asha_1', razorpayid: '', razorpaysecret: '' }
const payment = { name: 'Ravi', message: 'Great work', amount: '50' }

test('secrets round-trip and never store plaintext', () => {
  const stored = encryptSecret('my-secret')
  assert.ok(isEncrypted(stored))
  assert.ok(!stored.includes('my-secret'))
  assert.equal(decryptSecret(stored), 'my-secret')
  assert.notEqual(encryptSecret('my-secret'), stored)
})

test('tampered secrets are refused, legacy plaintext still reads', () => {
  const stored = encryptSecret('my-secret')
  const raw = Buffer.from(stored.slice(7), 'base64')
  raw[raw.length - 1] ^= 1
  assert.throws(() => decryptSecret('enc:v1:' + raw.toString('base64')))
  assert.equal(decryptSecret('legacy-value'), 'legacy-value')
})

test('a missing or short encryption key fails loudly', () => {
  const good = process.env.ENCRYPTION_KEY
  process.env.ENCRYPTION_KEY = 'short'
  assert.throws(() => encryptSecret('x'), /ENCRYPTION_KEY/)
  process.env.ENCRYPTION_KEY = good
})

test('usernames reject routes, symbols and bad lengths', () => {
  assert.equal(validateUsername(' Dev_1 ').value, 'Dev_1')
  for (const bad of ['Dashboard', 'api', 'ab', 'a'.repeat(31), 'a/b', 'a b', null, { $ne: 1 }]) {
    assert.ok(validateUsername(bad).error, `${JSON.stringify(bad)} should be rejected`)
  }
})

test('generated usernames are always valid', () => {
  for (const email of ['a@x.com', 'login@x.com', 'first.last+tag@x.com', '++@x.com', `${'z'.repeat(60)}@x.com`]) {
    assert.ok(validateUsername(usernameFromEmail(email)).value, email)
  }
})

test('profiles only accept test keys and https images', () => {
  assert.ok(validateProfile(profile).value)
  assert.ok(validateProfile({ ...profile, razorpayid: 'rzp_test_abc12345' }).value)
  assert.match(validateProfile({ ...profile, razorpayid: 'rzp_live_abc12345' }).error, /test key/)
  assert.match(validateProfile({ ...profile, profilepic: 'javascript:alert(1)' }).error, /https/)
  assert.equal(validateProfile({ ...profile, email: 'x@y.z' }).value.email, undefined)
  assert.ok(validateProfile(null).error)
})

test('payments need a whole rupee amount in range', () => {
  assert.equal(validatePayment(payment).value.rupees, 50)
  for (const amount of [0, -5, 1.5, NaN, Infinity, '', 'abc', 100001, null, undefined, [50]]) {
    assert.ok(validatePayment({ ...payment, amount }).error, `${String(amount)} should be rejected`)
  }
  assert.ok(validatePayment({ ...payment, message: 'x'.repeat(281) }).error)
})
