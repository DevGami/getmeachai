import Link from 'next/link'

const links = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/dashboard', label: 'Dashboard' },
]

export default function Footer() {
  return (
    <footer className="on-paint border-t-8 border-sun bg-ink text-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-12 gap-y-5 py-9">
        <div>
          <p className="lettering text-2xl text-sun">Get Me A Chai</p>
          <p className="mt-2">A demo on Razorpay test mode. No real money moves.</p>
        </div>
        <ul className="-mx-3 flex flex-wrap">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="flex min-h-11 items-center px-3 font-semibold underline-offset-4 hover:underline">{label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
