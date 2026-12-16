import { NextResponse } from 'next/server'
import { validatePaymentVerification } from 'razorpay/dist/utils/razorpay-utils'
import connectDb from '@/db/connectDb'
import Payment from '@/models/Payment'
import { findUserByUsername } from '@/lib/users'
import { decryptSecret } from '@/lib/secrets.mjs'

const reject = (message, status) => NextResponse.json({ success: false, message }, { status })

/** Razorpay Checkout posts here after a payment. Only a valid signature marks it paid. */
export async function POST(req) {
  let body
  try {
    body = Object.fromEntries(await req.formData())
  } catch {
    return reject('Expected form data.', 400)
  }

  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = body
  if (![orderId, paymentId, signature].every((v) => typeof v === 'string' && v)) {
    return reject('Missing payment details.', 400)
  }

  try {
    await connectDb()
    const payment = await Payment.findOne({ oid: orderId })
    if (!payment) return reject('Order not found.', 404)

    const creator = await findUserByUsername(payment.to_user).select('+razorpaysecret')
    if (!creator?.razorpaysecret) return reject('Creator not found.', 404)

    const valid = validatePaymentVerification(
      { order_id: orderId, payment_id: paymentId },
      signature,
      decryptSecret(creator.razorpaysecret)
    )
    if (!valid) return reject('Payment verification failed.', 400)

    if (!payment.done) {
      payment.done = true
      await payment.save()
    }

    // 303 turns Razorpay's POST into a normal GET of the creator page.
    const url = new URL(`/${encodeURIComponent(creator.username)}`, req.nextUrl.origin)
    url.searchParams.set('paymentdone', 'true')
    return NextResponse.redirect(url, 303)
  } catch (error) {
    console.error('Payment verification error:', error)
    return reject('Could not verify the payment.', 500)
  }
}
