import mongoose from 'mongoose'

// Reuse one connection across hot reloads and warm serverless invocations.
const cached = (global._mongoose ??= { conn: null, promise: null })

export default async function connectDb() {
  if (cached.conn) return cached.conn

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured')
  }

  cached.promise ??= mongoose.connect(process.env.MONGO_URI, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 8000,
  })

  try {
    cached.conn = await cached.promise
  } catch (error) {
    cached.promise = null // let the next request retry
    throw error
  }
  return cached.conn
}
