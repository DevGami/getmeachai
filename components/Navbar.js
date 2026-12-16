"use client"
import { useRef, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { GlassIcon } from '@/components/art/Glass'

const itemClass = 'flex min-h-12 w-full items-center px-5 text-left font-semibold hover:bg-teal-light'

function AccountMenu({ username }) {
  const [open, setOpen] = useState(false)
  const button = useRef(null)
  const close = () => setOpen(false)

  return (
    <div
      className="relative"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) close() }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        close()
        button.current?.focus()
      }}
    >
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="account-menu"
        className="flex min-h-11 items-center gap-2.5 rounded-[3px] bg-teal px-5 font-semibold text-white hover:bg-ink"
      >
        Account
        <svg viewBox="0 0 12 8" className={`w-3 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M1 1.500 6 6.500 11 1.500" />
        </svg>
      </button>

      {open && (
        // The mousedown guard keeps focus on the button in Safari, which does not focus clicked links.
        <ul id="account-menu" onMouseDown={(e) => e.preventDefault()} className="on-paint absolute top-full right-0 mt-2.5 w-52 bg-teal py-2 text-white">
          <li><Link href="/dashboard" onClick={close} className={itemClass}>Dashboard</Link></li>
          <li><Link href={`/${username}`} onClick={close} className={itemClass}>Your page</Link></li>
          <li><button type="button" onClick={() => signOut({ callbackUrl: '/login' })} className={itemClass}>Sign out</button></li>
        </ul>
      )}
    </div>
  )
}

export default function Navbar() {
  const { data: session, status } = useSession()

  return (
    <header className="sticky top-0 z-40 bg-sun">
      <nav aria-label="Main" className="wrap flex h-16 items-center gap-2 sm:gap-6">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-2.5">
          <GlassIcon className="h-9" />
          <span className="lettering text-xl whitespace-nowrap sm:text-2xl">Get Me A Chai</span>
        </Link>
        <Link href="/about" className={`min-h-11 items-center px-2 font-semibold underline-offset-4 hover:underline ${session ? 'hidden min-[420px]:flex' : 'flex'}`}>About</Link>
        {session ? (
          <AccountMenu username={session.user.name} />
        ) : (
          <Link
            href="/login"
            className={`flex min-h-11 items-center rounded-[3px] bg-teal px-5 font-semibold whitespace-nowrap text-white hover:bg-ink ${status === 'loading' ? 'invisible' : ''}`}
          >
            Log in
          </Link>
        )}
      </nav>
    </header>
  )
}
