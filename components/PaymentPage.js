"use client"
import { useEffect, useState } from 'react'
import Script from 'next/script'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { ToastContainer, toast } from 'react-toastify'
import { createOrder } from '@/actions/useractions'
import { Avatar, Cover } from '@/components/Avatar'
import { validatePayment } from '@/lib/validation.mjs'

const inputClass = "w-full p-3 rounded-xl bg-slate-800 border border-white/10 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"

const PaymentPage = ({ creator, supporters, stats }) => {
    const { username } = creator
    const [paymentform, setPaymentform] = useState({ name: "", message: "", amount: "" })
    const [paying, setPaying] = useState(false)
    const searchParams = useSearchParams()
    const router = useRouter()

    // Show a toast when returning from a successful payment
    useEffect(() => {
        if (searchParams.get("paymentdone") === "true") {
            toast('🎉 Thanks for your donation!', { toastId: 'paymentdone' })
            // Clean the URL so the toast doesn't re-appear on refresh
            router.replace(`/${username}`)
        }
    }, [searchParams, router, username])

    const handleChange = (e) => {
        setPaymentform({ ...paymentform, [e.target.name]: e.target.value })
    }

    const pay = async (e) => {
        e.preventDefault()

        const check = validatePayment(paymentform)
        if (check.error) {
            toast.error(check.error)
            return
        }
        if (!window.Razorpay) {
            toast.error("The payment window is still loading. Please try again in a moment.")
            return
        }

        setPaying(true)
        try {
            const order = await createOrder(username, paymentform)
            if (order.error) {
                toast.error(order.error)
                return
            }

            const checkout = new window.Razorpay({
                key: order.keyId,
                amount: order.amount,
                currency: "INR",
                name: "Get Me A Chai",
                description: `Support @${username}`,
                order_id: order.orderId,
                callback_url: `${window.location.origin}/api/razorpay`,
                prefill: { name: paymentform.name },
                theme: { color: "#7c3aed" },
            })
            checkout.on('payment.failed', (response) => {
                toast.error(`Payment failed: ${response.error.description}`)
            })
            checkout.open()
        } catch (err) {
            console.error("Payment error:", err)
            toast.error("Something went wrong. Please try again.")
        } finally {
            setPaying(false)
        }
    }

    return (
        <>
            {/* Single ToastContainer — only one needed */}
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="dark"
            />

            <Script src="https://checkout.razorpay.com/v1/checkout.js" />

            {/* Cover image */}
            <div className="cover w-full relative">
                <Cover src={creator.coverpic} className="w-full h-48 md:h-[350px] shadow-blue-700 shadow-sm" />
                {/* Profile picture */}
                <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 border-white/20 border-4 overflow-hidden rounded-full size-32 shadow-xl shadow-black/50">
                    <Avatar src={creator.profilepic} name={creator.name || username} className="rounded-full size-32 text-5xl" />
                </div>
            </div>

            {/* Creator info */}
            <div className="info flex justify-center items-center mt-20 mb-8 flex-col gap-2 px-4">
                <h1 className="font-bold text-xl text-white">@{username}</h1>
                <div className="text-slate-400 text-sm text-center">
                    {creator.name ? `${creator.name} — ` : ''}Let&apos;s help {username} get a chai! ☕
                </div>
                <div className="flex gap-4 mt-1">
                    <span className="text-slate-500 text-sm">
                        <span className="text-white font-semibold">{stats.count}</span> {stats.count === 1 ? 'payment' : 'payments'}
                    </span>
                    <span className="text-slate-500 text-sm">
                        <span className="text-white font-semibold">₹{stats.raised.toLocaleString('en-IN')}</span> raised
                    </span>
                </div>
            </div>

            {/* Payment section */}
            <div className="payment flex gap-4 w-full max-w-5xl mx-auto mb-16 flex-col md:flex-row px-4">
                {/* Supporters leaderboard */}
                <div className="supporters w-full md:w-1/2 bg-slate-900/80 border border-white/10 rounded-2xl text-white px-5 py-8">
                    <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                        🏆 Top Payments
                    </h2>
                    <ul className="space-y-4">
                        {supporters.length === 0 ? (
                            <li className="text-slate-500 text-sm text-center py-4">
                                No payments yet. Be the first to support! ☕
                            </li>
                        ) : (
                            supporters.map((p) => (
                                <li key={p.id} className="flex gap-3 items-start">
                                    <Image width={36} height={36} src="/avatar.gif" alt="" unoptimized className="rounded-full flex-shrink-0" />
                                    <div className="text-sm min-w-0 break-words">
                                        <span className="font-semibold text-white">{p.name}</span>
                                        {' '}donated{' '}
                                        <span className="font-bold text-purple-400">₹{p.amount.toLocaleString('en-IN')}</span>
                                        {p.message && (
                                            <span className="text-slate-400"> — &quot;{p.message}&quot;</span>
                                        )}
                                    </div>
                                </li>
                            ))
                        )}
                    </ul>
                </div>

                {/* Make a payment */}
                <div className="makePayment w-full md:w-1/2 bg-slate-900/80 border border-white/10 rounded-2xl text-white px-5 py-8">
                    <h2 className="text-xl font-bold mb-5">☕ Buy a Chai</h2>

                    {!creator.acceptsPayments ? (
                        <div className="bg-yellow-900/30 border border-yellow-700/50 rounded-xl p-4 text-sm text-yellow-300">
                            ⚠️ <strong>@{username}</strong> isn&apos;t accepting payments yet. Please check back soon.
                        </div>
                    ) : (
                        <form onSubmit={pay} className="flex gap-3 flex-col">
                            <input
                                onChange={handleChange}
                                value={paymentform.name}
                                name="name"
                                type="text"
                                className={inputClass}
                                placeholder="Your name"
                                aria-label="Your name"
                                required
                                minLength={3}
                                maxLength={60}
                            />
                            <input
                                onChange={handleChange}
                                value={paymentform.message}
                                name="message"
                                type="text"
                                className={inputClass}
                                placeholder="Your message"
                                aria-label="Your message"
                                required
                                minLength={4}
                                maxLength={280}
                            />
                            <input
                                onChange={handleChange}
                                value={paymentform.amount}
                                name="amount"
                                type="number"
                                min="1"
                                className={inputClass}
                                max="100000"
                                step="1"
                                required
                                placeholder="Amount in ₹ (e.g. 10, 50, 100)"
                                aria-label="Amount in rupees"
                            />

                            <button
                                type="submit"
                                disabled={paying}
                                className="text-white bg-gradient-to-br from-purple-600 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-xl text-sm px-5 py-3 text-center transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:from-slate-600 disabled:to-slate-600"
                            >
                                {paying ? 'Processing…' : '☕ Pay Now'}
                            </button>

                            {/* Quick amount buttons */}
                            <div className="flex flex-wrap gap-2 mt-2">
                                {[10, 20, 50, 100, 500].map((amt) => (
                                    <button
                                        key={amt}
                                        type="button"
                                        className="bg-slate-800 hover:bg-slate-700 border border-white/10 px-3 py-2 rounded-lg text-sm transition-colors"
                                        onClick={() => {
                                            setPaymentform(prev => ({ ...prev, amount: String(amt) }))
                                        }}
                                    >
                                        ₹{amt}
                                    </button>
                                ))}
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </>
    )
}

export default PaymentPage
