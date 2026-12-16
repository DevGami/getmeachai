import { cache } from 'react'
import { notFound } from 'next/navigation'
import PaymentPage from '@/components/PaymentPage'
import { getCreatorPage } from '@/lib/creators'

// Shared by the page and its metadata, so the database is queried once.
const loadCreator = cache(getCreatorPage)

export async function generateMetadata({ params }) {
  const data = await loadCreator((await params).username)
  if (!data) return { title: 'Creator not found' }
  const { username, name } = data.creator
  return {
    title: `Support ${name || username}`,
    description: `Buy ${name || username} a chai on Get Me A Chai.`,
  }
}

export default async function CreatorPage({ params }) {
  const data = await loadCreator((await params).username)
  if (!data) notFound()
  return <PaymentPage {...data} />
}
