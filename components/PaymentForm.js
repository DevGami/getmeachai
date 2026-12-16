"use client"
import { useState } from 'react'
import Script from 'next/script'
import { createOrder } from '@/actions/useractions'
import GlassPicker from '@/components/GlassPicker'
import Notice from '@/components/Notice'
import { rupees } from '@/components/price'
import { MAX_RUPEES, MIN_RUPEES, validatePayment } from '@/lib/validation.mjs'

const QUICK_AMOUNTS = [10, 20, 50, 100, 500]
const CHECKOUT_PINK = '#d4145a'

export default function PaymentForm({ username }) {
  const [form, setForm] = useState({ name: '', message: '', amount: '' })
  const [paying, setPaying] = useState(false)
  const [problem, setProblem] = useState(null)

  const setAmount = (amount) => setForm((prev) => ({ ...prev, amount }))
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const pay = async (e) => {
    e.preventDefault()
    setProblem(null)

    const check = validatePayment(form)
    if (check.error) {
      setProblem({ title: check.error })
      return
    }
    if (!window.Razorpay) {
      setProblem({ title: 'The payment window is still loading.', detail: 'Please try again in a moment.' })
      return
    }

    setPaying(true)
    try {
      const order = await createOrder(username, form)
      if (order.error) {
        setProblem({ title: order.error })
        return
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: 'INR',
        name: 'Get Me A Chai',
        description: `Support @${username}`,
        order_id: order.orderId,
        callback_url: `${window.location.origin}/api/razorpay`,
        prefill: { name: form.name },
        theme: { color: CHECKOUT_PINK },
      })
      checkout.on('payment.failed', (response) => {
        setProblem({
          title: 'The payment did not go through.',
          detail: `Razorpay said: ${response.error.description} Nothing was added to the tab. Your name and message are still here, so you can try again.`,
        })
      })
      checkout.open()
    } catch (err) {
      console.error('Payment error:', err)
      setProblem({ title: 'Something went wrong.', detail: 'Please try again.' })
    } finally {
      setPaying(false)
    }
  }

  const { value: valid } = validatePayment({ ...form, name: 'any', message: 'valid' })

  return (
    <form onSubmit={pay}>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      <div className="bg-sun px-5 py-6 sm:px-8">
        <GlassPicker amount={form.amount} onPick={setAmount} />

        <div className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-4">
          <div className="w-40">
            <label htmlFor="amount" className="mb-1 block font-semibold">Or type an amount</label>
            <div className="relative">
              <span aria-hidden="true" className="absolute inset-y-0 left-3.5 flex items-center font-semibold">₹</span>
              <input
                id="amount"
                name="amount"
                type="number"
                inputMode="numeric"
                min={MIN_RUPEES}
                max={MAX_RUPEES}
                step="1"
                required
                value={form.amount}
                onChange={handleChange}
                aria-label="Amount in rupees"
                className="field pl-8"
              />
            </div>
          </div>
          <div role="group" aria-label="Common amounts" className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((amount) => (
              <button
                key={amount}
                type="button"
                aria-pressed={form.amount === String(amount)}
                onClick={() => setAmount(String(amount))}
                className="min-h-12 min-w-12 rounded-[3px] px-2.5 font-semibold underline decoration-2 underline-offset-4 hover:bg-sun-deep aria-pressed:bg-teal aria-pressed:text-white aria-pressed:no-underline"
              >
                {rupees(amount)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-5 bg-white px-5 py-7 sm:px-8">
        <div>
          <label htmlFor="supporter-name" className="mb-1 block font-semibold">Your name</label>
          <input
            id="supporter-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={3}
            maxLength={60}
            value={form.name}
            onChange={handleChange}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="message" className="mb-1 block font-semibold">Your message</label>
          <input
            id="message"
            name="message"
            type="text"
            required
            minLength={4}
            maxLength={280}
            value={form.message}
            onChange={handleChange}
            aria-describedby="message-help"
            className="field"
          />
          <p id="message-help" className="mt-1.5 text-[0.9375rem]">Your name and message are shown on this page.</p>
        </div>

        {problem && <Notice title={problem.title}>{problem.detail}</Notice>}

        <button type="submit" disabled={paying} className="btn w-full">
          {paying ? 'Opening Razorpay…' : valid ? `Pay ${rupees(valid.rupees)}` : 'Pay'}
        </button>
        <p className="text-[0.9375rem]">
          This demo uses Razorpay test mode. No real money moves, so pay with one of{' '}
          <a href="https://razorpay.com/docs/payments/payments/test-card-details/" target="_blank" rel="noreferrer" className="link">
            Razorpay&apos;s test cards
          </a>
          , not your own.
        </p>
      </div>
    </form>
  )
}
