import { cache } from 'react'
import { notFound } from 'next/navigation'
import PaymentPage from '@/components/PaymentPage'
import { getCreatorPage } from '@/lib/creators'

// Shared by the page and its metadata, so the database is queried once.
const loadCreator = cache(getCreatorPage)

export async function generateMetadata({ params }, parent) {
  const data = await loadCreator((await params).username)
  if (!data) return { title: 'Creator not found' }
  const { username, name } = data.creator
  const title = `Buy ${name || username} a chai`
  const description = `${name || username} is on Get Me A Chai. A glass is ₹10, and you can leave a message with it.`
  // Next.js replaces the whole openGraph object, so carry the shared picture over.
  const { siteName, type, images } = (await parent).openGraph
  return { title, description, openGraph: { title, description, siteName, type, images } }
}

export default async function CreatorPage({ params }) {
  const data = await loadCreator((await params).username)
  if (!data) notFound()
  return <PaymentPage {...data} />
}
