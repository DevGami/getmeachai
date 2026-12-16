import User, { CASE_INSENSITIVE } from '@/models/User'
import { usernameFromEmail } from '@/lib/validation.mjs'

/** Usernames keep their original case but are matched without it. */
export function findUserByUsername(username) {
  return User.findOne({ username: String(username) }).collation(CASE_INSENSITIVE)
}

/** Returns the account for an OAuth profile, creating it on first sign-in. */
export async function findOrCreateUser({ email, name, image }) {
  const existing = await User.findOne({ email })
  if (existing) return existing

  const base = usernameFromEmail(email)
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const username = attempt === 0 ? base : `${base}_${Math.random().toString(36).slice(2, 7)}`
    if (await findUserByUsername(username)) continue
    try {
      return await User.create({ email, username, name: name || '', profilepic: image || '' })
    } catch (error) {
      if (error?.code !== 11000) throw error
      // Another request won the race: for this email, or only for this username.
      const winner = await User.findOne({ email })
      if (winner) return winner
    }
  }
  throw new Error('Could not allocate a unique username')
}
