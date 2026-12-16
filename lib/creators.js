import connectDb from '@/db/connectDb'
import Payment from '@/models/Payment'
import { findUserByUsername } from '@/lib/users'

/** Everything a public creator page may show. Never add emails or keys here. */
export async function getCreatorPage(username) {
  await connectDb()
  const user = await findUserByUsername(username).select('+razorpaysecret').lean()
  if (!user) return null

  const paid = { to_user: user.username, done: true }
  const [top, [totals]] = await Promise.all([
    Payment.find(paid).sort({ amount: -1 }).limit(10).select('name message amount').lean(),
    Payment.aggregate([
      { $match: paid },
      { $group: { _id: null, count: { $sum: 1 }, raised: { $sum: '$amount' } } },
    ]),
  ])

  return {
    creator: {
      username: user.username,
      name: user.name || '',
      profilepic: user.profilepic || '',
      coverpic: user.coverpic || '',
      acceptsPayments: Boolean(user.razorpayid && user.razorpaysecret),
    },
    supporters: top.map((p) => ({ id: String(p._id), name: p.name, message: p.message || '', amount: p.amount })),
    stats: { count: totals?.count ?? 0, raised: totals?.raised ?? 0 },
  }
}
