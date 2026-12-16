"use client"
import { useEffect, useState } from 'react'
import { useSession } from "next-auth/react"
import { useRouter } from 'next/navigation'
import { getMyProfile, updateProfile } from '@/actions/useractions'
import { Avatar } from '@/components/Avatar'
import { validateProfile } from '@/lib/validation.mjs'
import { ToastContainer, toast } from 'react-toastify'

const Dashboard = () => {
    const { status, update } = useSession()
    const router = useRouter()
    const [form, setform] = useState(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (status === 'unauthenticated') router.replace('/login')
        if (status !== 'authenticated') return

        let active = true
        getMyProfile()
            .then((result) => {
                if (!active) return
                if (result.error) toast.error(result.error)
                // The server never sends the saved secret, only whether one exists.
                else setform({ ...result.profile, razorpaysecret: '' })
            })
            .catch(() => active && toast.error('Could not load your profile. Please refresh the page.'))
        return () => { active = false }
    }, [status, router])

    const handleChange = (e) => {
        setform({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        const check = validateProfile(form)
        if (check.error) {
            toast.error(check.error)
            return
        }

        setSaving(true)
        try {
            const result = await updateProfile(form)

            if (result.error) {
                toast.error(result.error)
                return
            }

            // Refresh the session so Navbar/links update to new username
            await update()

            toast.success('✅ Profile updated! Redirecting to your page…')

            // Redirect to the user's public profile page after a short delay
            setTimeout(() => {
                router.push(`/${result.username}`)
            }, 1500)
        } catch (err) {
            console.error('Error updating profile:', err)
            toast.error('An unexpected error occurred. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            {/* ToastContainer is always rendered (not inside loading conditional) */}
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

            {!form ? (
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-white text-center">
                        <svg className="animate-spin h-10 w-10 mx-auto mb-4 text-purple-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                        </svg>
                        <p className="text-slate-400">Loading your profile…</p>
                    </div>
                </div>
            ) : (
                <div className="container mx-auto py-10 px-4 max-w-2xl">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-bold text-white mb-2">Your Dashboard</h1>
                        <p className="text-slate-400 text-sm">Manage your profile and payment settings</p>
                    </div>

                    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
                        <form className="space-y-5" onSubmit={handleSubmit}>

                            {/* Name */}
                            <div>
                                <label htmlFor="name" className="block mb-1.5 text-sm font-medium text-slate-300">
                                    Display Name
                                </label>
                                <input
                                    value={form.name}
                                    onChange={handleChange}
                                    type="text"
                                    name="name"
                                    id="name"
                                    placeholder="Your full name"
                                    className="block w-full p-3 text-white bg-slate-800 border border-white/10 rounded-xl text-sm placeholder-slate-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent focus:outline-none transition"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="email" className="block mb-1.5 text-sm font-medium text-slate-300">
                                    Email
                                </label>
                                <input
                                    value={form.email}
                                    onChange={handleChange}
                                    type="email"
                                    name="email"
                                    id="email"
                                    placeholder="your@email.com"
                                    readOnly
                                    className="block w-full p-3 text-slate-400 bg-slate-800/50 border border-white/10 rounded-xl text-sm placeholder-slate-500 cursor-not-allowed focus:outline-none"
                                />
                                <p className="text-xs text-slate-500 mt-1">Email is linked to your OAuth account and cannot be changed.</p>
                            </div>

                            {/* Username */}
                            <div>
                                <label htmlFor="username" className="block mb-1.5 text-sm font-medium text-slate-300">
                                    Username <span className="text-slate-500 text-xs">(used in your profile URL)</span>
                                </label>
                                <div className="flex items-center bg-slate-800 border border-white/10 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-purple-500 transition">
                                    <span className="pl-3 text-slate-500 text-sm select-none">/</span>
                                    <input
                                        value={form.username}
                                        onChange={handleChange}
                                        type="text"
                                        name="username"
                                        id="username"
                                        placeholder="yourname"
                                        className="flex-1 p-3 text-white bg-transparent text-sm placeholder-slate-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Profile Picture */}
                            <div>
                                <label htmlFor="profilepic" className="block mb-1.5 text-sm font-medium text-slate-300">
                                    Profile Picture URL
                                </label>
                                <input
                                    value={form.profilepic}
                                    onChange={handleChange}
                                    type="text"
                                    name="profilepic"
                                    id="profilepic"
                                    placeholder="https://example.com/your-photo.jpg"
                                    className="block w-full p-3 text-white bg-slate-800 border border-white/10 rounded-xl text-sm placeholder-slate-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent focus:outline-none transition"
                                />
                                {form.profilepic && (
                                    <div className="mt-2 flex items-center gap-2">
                                        <Avatar src={form.profilepic} name={form.name} className="w-10 h-10 rounded-full border border-white/20" />
                                        <span className="text-xs text-slate-500">Preview</span>
                                    </div>
                                )}
                            </div>

                            {/* Cover Picture */}
                            <div>
                                <label htmlFor="coverpic" className="block mb-1.5 text-sm font-medium text-slate-300">
                                    Cover Picture URL
                                </label>
                                <input
                                    value={form.coverpic}
                                    onChange={handleChange}
                                    type="text"
                                    name="coverpic"
                                    id="coverpic"
                                    placeholder="https://example.com/your-cover.jpg"
                                    className="block w-full p-3 text-white bg-slate-800 border border-white/10 rounded-xl text-sm placeholder-slate-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent focus:outline-none transition"
                                />
                            </div>

                            {/* Razorpay Section */}
                            <div className="pt-4 border-t border-white/10">
                                <h2 className="text-sm font-semibold text-slate-300 mb-1">💳 Razorpay Settings</h2>
                                <p className="text-xs text-slate-500 mb-4">
                                    Add your <strong className="text-slate-400">Test Mode</strong> Razorpay API keys to enable payments on your page.
                                    Get them at <a href="https://dashboard.razorpay.com" target="_blank" rel="noreferrer" className="text-purple-400 hover:underline">dashboard.razorpay.com</a> → Settings → API Keys.
                                </p>

                                <div className="space-y-3">
                                    <div>
                                        <label htmlFor="razorpayid" className="block mb-1.5 text-sm font-medium text-slate-300">
                                            Razorpay Key ID <span className="text-slate-500 text-xs">(starts with rzp_test_)</span>
                                        </label>
                                        <input
                                            value={form.razorpayid}
                                            onChange={handleChange}
                                            type="text"
                                            name="razorpayid"
                                            id="razorpayid"
                                            placeholder="rzp_test_xxxxxxxxxxxx"
                                            className="block w-full p-3 text-white bg-slate-800 border border-white/10 rounded-xl text-sm placeholder-slate-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent focus:outline-none transition font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="razorpaysecret" className="block mb-1.5 text-sm font-medium text-slate-300">
                                            Razorpay Key Secret
                                        </label>
                                        <input
                                            value={form.razorpaysecret}
                                            onChange={handleChange}
                                            type="password"
                                            name="razorpaysecret"
                                            id="razorpaysecret"
                                            autoComplete="off"
                                            placeholder={form.hasSecret ? 'Saved. Leave blank to keep it.' : 'Your Razorpay secret key'}
                                            className="block w-full p-3 text-white bg-slate-800 border border-white/10 rounded-xl text-sm placeholder-slate-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent focus:outline-none transition font-mono"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Save Button */}
                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full py-3 px-6 text-white font-semibold bg-gradient-to-br from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600 focus:ring-4 focus:ring-purple-500/30 focus:outline-none rounded-xl text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {saving ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                            </svg>
                                            Saving…
                                        </span>
                                    ) : 'Save Profile'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}

export default Dashboard
