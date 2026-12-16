'use server'

// Every export in this file is a public HTTP endpoint. Check the session before
// touching account data, and never return a raw database document.

import Razorpay from 'razorpay'
import { getServerSession } from 'next-auth'
import connectDb from '@/db/connectDb'
import Payment from '@/models/Payment'
import User from '@/models/User'
import { authOptions } from '@/lib/auth'
import { findUserByUsername } from '@/lib/users'
import { decryptSecret, encryptSecret, isEncrypted } from '@/lib/secrets.mjs'
import { validatePayment, validateProfile } from '@/lib/validation.mjs'

async function getSignedInUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return null
  await connectDb()
  return User.findOne({ email: session.user.email }).select('+razorpaysecret')
}

/** Creates a Razorpay order for a creator and records it as pending. */
export async function createOrder(username, form) {
  const payment = validatePayment(form)
  if (payment.error) return { error: payment.error }
  const { rupees, name, message } = payment.value

  try {
    await connectDb()
    const creator = await findUserByUsername(username).select('+razorpaysecret')
    if (!creator) return { error: 'Creator not found.' }
    if (!creator.razorpayid || !creator.razorpaysecret) {
      return { error: 'This creator has not set up payments yet.' }
    }

    const secret = decryptSecret(creator.razorpaysecret)
    if (!isEncrypted(creator.razorpaysecret)) {
      // Saved before encryption was added: upgrade it in place.
      creator.razorpaysecret = encryptSecret(secret)
      await creator.save()
    }

    const razorpay = new Razorpay({ key_id: creator.razorpayid, key_secret: secret })
    const order = await razorpay.orders.create({ amount: rupees * 100, currency: 'INR' })

    await Payment.create({ oid: order.id, amount: rupees, to_user: creator.username, name, message })

    return { orderId: order.id, amount: order.amount, keyId: creator.razorpayid }
  } catch (error) {
    console.error('Could not create order:', error?.error?.description || error)
    if (error?.statusCode === 401) {
      return { error: "This creator's Razorpay keys were rejected. Ask them to check their dashboard." }
    }
    return { error: 'Could not start the payment. Please try again.' }
  }
}

/** The signed-in creator's own settings. The secret itself is never sent back. */
export async function getMyProfile() {
  const user = await getSignedInUser()
  if (!user) return { error: 'Please sign in again.' }

  return {
    profile: {
      name: user.name || '',
      email: user.email,
      username: user.username,
      profilepic: user.profilepic || '',
      coverpic: user.coverpic || '',
      razorpayid: user.razorpayid || '',
      hasSecret: Boolean(user.razorpaysecret),
    },
  }
}

export async function updateProfile(form) {
  const user = await getSignedInUser()
  if (!user) return { error: 'Please sign in again.' }

  const profile = validateProfile(form)
  if (profile.error) return { error: profile.error }
  const { razorpaysecret, ...fields } = profile.value

  const keyChanged = fields.razorpayid !== (user.razorpayid || '')
  if (fields.razorpayid && !razorpaysecret && (keyChanged || !user.razorpaysecret)) {
    return { error: 'Enter the Razorpay secret that belongs to this Key ID.' }
  }

  try {
    const owner = await findUserByUsername(fields.username)
    if (owner && !owner._id.equals(user._id)) {
      return { error: 'Username already taken. Please choose a different one.' }
    }

    const oldUsername = user.username
    Object.assign(user, fields)
    if (!fields.razorpayid) user.razorpaysecret = undefined
    else if (razorpaysecret) user.razorpaysecret = encryptSecret(razorpaysecret)
    await user.save()

    if (oldUsername !== user.username) {
      await Payment.updateMany({ to_user: oldUsername }, { $set: { to_user: user.username } })
    }
    return { username: user.username }
  } catch (error) {
    if (error?.code === 11000) {
      return { error: 'Username already taken. Please choose a different one.' }
    }
    console.error('Could not update profile:', error)
    return { error: 'Could not save your profile. Please try again.' }
  }
}
