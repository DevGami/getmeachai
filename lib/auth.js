import GitHubProvider from 'next-auth/providers/github'
import GoogleProvider from 'next-auth/providers/google'
import connectDb from '@/db/connectDb'
import User from '@/models/User'
import { findOrCreateUser } from '@/lib/users'

export const authOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
      authorization: { params: { prompt: 'select_account' } },
    }),
  ],

  callbacks: {
    async signIn({ user }) {
      // GitHub can withhold the email, and accounts are keyed by it.
      if (!user?.email) return '/login?error=NoEmail'
      try {
        await connectDb()
        await findOrCreateUser(user)
        return true
      } catch (error) {
        console.error('Sign-in failed:', error)
        return false
      }
    },

    async session({ session }) {
      try {
        await connectDb()
        const user = await User.findOne({ email: session.user.email }).select('username').lean()
        // The navbar links to /{username}, so the session name carries the username.
        if (user) session.user.name = user.username
      } catch (error) {
        console.error('Could not load the session user:', error)
      }
      return session
    },
  },

  pages: { signIn: '/login', error: '/login' },
  secret: process.env.NEXTAUTH_SECRET,
}
