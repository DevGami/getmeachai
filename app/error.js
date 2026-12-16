"use client"

export default function Error({ reset }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold">We can&apos;t load this page right now</h1>
      <p className="max-w-md text-slate-400">The service is temporarily unavailable. Please try again in a moment.</p>
      <button type="button" onClick={reset} className="rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold hover:bg-purple-700">
        Try again
      </button>
    </div>
  )
}
