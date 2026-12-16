import Link from 'next/link'
import ClosedStall from '@/components/ClosedStall'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <ClosedStall
      painted="404"
      title="No stall at this address"
      text="Nobody has a page here. If you followed a link to a creator, check the spelling. They may also have changed their username."
    >
      <Link href="/" className="btn">Go to the home page</Link>
    </ClosedStall>
  )
}
