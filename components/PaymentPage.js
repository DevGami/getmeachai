"use client"
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { GlassIcon } from '@/components/art/Glass'
import Notice from '@/components/Notice'
import PaymentForm from '@/components/PaymentForm'
import Signboard from '@/components/Signboard'
import SupportersTab from '@/components/SupportersTab'

function ThankYou({ name, onAgain }) {
  return (
    <div role="status" className="on-paint keyline relative bg-pink px-8 py-12 text-white sm:px-12">
      <div className="flex items-end gap-4">
        {[0, 1, 2].map((i) => <GlassIcon key={i} line="#fff" className={i === 1 ? 'h-32' : 'h-24'} />)}
      </div>
      <p className="lettering mt-8 text-5xl text-sun">Thank you!</p>
      <p className="mt-4 max-w-md text-lg">
        Your payment went through and {name} has a chai from you. Larger payments are listed by name on the tab, and
        every one counts towards the total.
      </p>
      <button type="button" onClick={onAgain} className="link mt-5 min-h-11 text-lg">Buy another round</button>
    </div>
  )
}

function NotTakingPayments({ name }) {
  return (
    <div className="bg-sun px-6 py-10 sm:px-8">
      <GlassIcon level={0} className="h-24" />
      <p className="lettering mt-6 text-3xl">The kettle isn&apos;t on yet</p>
      <p className="mt-3 max-w-md text-lg">
        {name} hasn&apos;t connected a Razorpay test account, so this page can&apos;t take payments. Please check back soon.
      </p>
    </div>
  )
}

export default function PaymentPage({ creator, supporters, stats }) {
  const { username } = creator
  const name = creator.name || username
  const router = useRouter()
  const result = useSearchParams()
  const justPaid = result.get('paymentdone') === 'true'
  const notConfirmed = result.get('paymentproblem') === 'true'
  const [thanked, setThanked] = useState(justPaid)
  const [problem] = useState(notConfirmed)

  useEffect(() => {
    // Clean the URL so the message does not come back on refresh.
    if (justPaid || notConfirmed) router.replace(`/${username}`, { scroll: false })
  }, [justPaid, notConfirmed, router, username])

  return (
    <>
      <Signboard creator={creator} as="h1" />

      <div className="wrap grid gap-x-14 gap-y-16 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:py-14">
        <section aria-labelledby="pay-heading">
          <h2 id="pay-heading" className="lettering text-4xl text-teal">Buy a chai</h2>
          {problem && !thanked && (
            <div className="mt-7">
              <Notice title="We could not confirm that payment.">
                It has not been added to the tab. Please try again, or let {name} know if it keeps happening.
              </Notice>
            </div>
          )}
          <div className="mt-7">
            {thanked ? (
              <ThankYou name={name} onAgain={() => setThanked(false)} />
            ) : creator.acceptsPayments ? (
              <PaymentForm username={username} />
            ) : (
              <NotTakingPayments name={name} />
            )}
          </div>
        </section>
        <SupportersTab supporters={supporters} stats={stats} name={name} />
      </div>
    </>
  )
}
