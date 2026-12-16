// Pure validation helpers: no database, no framework, unit-tested in test/.

export const MIN_RUPEES = 1
export const MAX_RUPEES = 100_000

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,30}$/

// Usernames share the URL space with app routes, so these can never be claimed.
export const RESERVED_USERNAMES = new Set([
  'about', 'admin', 'api', 'dashboard', 'favicon', 'login', 'logout', 'public', 'robots', 'sitemap', 'static',
])

const text = (value) => (typeof value === 'string' ? value.trim() : '')

export function validateUsername(value) {
  const username = text(value)
  if (!USERNAME_PATTERN.test(username)) {
    return { error: 'Usernames must be 3-30 characters: letters, numbers and underscores only.' }
  }
  if (RESERVED_USERNAMES.has(username.toLowerCase())) {
    return { error: 'That username is reserved. Please choose a different one.' }
  }
  return { value: username }
}

/** Builds a valid starting username from an email address. */
export function usernameFromEmail(email) {
  const base = text(email).split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').slice(0, 24)
  return validateUsername(base).value ?? `user_${base}`.slice(0, 24)
}

function validateImageUrl(value, label) {
  const url = text(value)
  if (!url) return { value: '' }
  try {
    if (url.length <= 2048 && new URL(url).protocol === 'https:') return { value: url }
  } catch {
    // fall through to the error below
  }
  return { error: `${label} must be a full https:// URL.` }
}

export function validateProfile(input) {
  const data = input && typeof input === 'object' ? input : {}

  const name = text(data.name)
  if (name.length < 2 || name.length > 60) {
    return { error: 'Display name must be 2-60 characters long.' }
  }

  const username = validateUsername(data.username)
  if (username.error) return username

  const profilepic = validateImageUrl(data.profilepic, 'Profile picture')
  if (profilepic.error) return profilepic
  const coverpic = validateImageUrl(data.coverpic, 'Cover picture')
  if (coverpic.error) return coverpic

  const razorpayid = text(data.razorpayid)
  if (razorpayid && !/^rzp_test_[A-Za-z0-9]{6,40}$/.test(razorpayid)) {
    return { error: "Razorpay Key ID must be a test key starting with 'rzp_test_'." }
  }
  const razorpaysecret = text(data.razorpaysecret)
  if (razorpaysecret.length > 100) {
    return { error: 'That Razorpay secret looks too long.' }
  }

  return {
    value: {
      name,
      username: username.value,
      profilepic: profilepic.value,
      coverpic: coverpic.value,
      razorpayid,
      razorpaysecret,
    },
  }
}

export function validatePayment(input) {
  const data = input && typeof input === 'object' ? input : {}

  const rupees = typeof data.amount === 'string' && data.amount.trim() ? Number(data.amount) : data.amount
  if (!Number.isInteger(rupees) || rupees < MIN_RUPEES || rupees > MAX_RUPEES) {
    return { error: `Enter a whole amount between ₹${MIN_RUPEES} and ₹${MAX_RUPEES.toLocaleString('en-IN')}.` }
  }
  const name = text(data.name)
  if (name.length < 3 || name.length > 60) {
    return { error: 'Your name must be 3-60 characters long.' }
  }
  const message = text(data.message)
  if (message.length < 4 || message.length > 280) {
    return { error: 'Your message must be 4-280 characters long.' }
  }

  return { value: { rupees, name, message } }
}
