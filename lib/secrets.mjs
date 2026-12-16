// Encrypts creators' Razorpay secrets before they are written to MongoDB.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

const PREFIX = 'enc:v1:'

function getKey() {
  const key = Buffer.from(process.env.ENCRYPTION_KEY ?? '', 'base64')
  if (key.length !== 32) {
    throw new Error('ENCRYPTION_KEY must be 32 random bytes, base64 encoded')
  }
  return key
}

export const isEncrypted = (value) => typeof value === 'string' && value.startsWith(PREFIX)

export function encryptSecret(plaintext) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', getKey(), iv)
  const body = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64')
}

/** Values saved before encryption was added are returned unchanged. */
export function decryptSecret(stored) {
  if (!isEncrypted(stored)) return stored
  const raw = Buffer.from(stored.slice(PREFIX.length), 'base64')
  const decipher = createDecipheriv('aes-256-gcm', getKey(), raw.subarray(0, 12))
  decipher.setAuthTag(raw.subarray(12, 28))
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8')
}
