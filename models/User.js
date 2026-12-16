import mongoose from 'mongoose'

const { Schema, model, models } = mongoose

export const CASE_INSENSITIVE = { locale: 'en', strength: 2 }

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String },
    username: { type: String, required: true },
    profilepic: { type: String },
    coverpic: { type: String },
    razorpayid: { type: String },
    // Encrypted with lib/secrets.mjs. `select: false` keeps it out of every
    // query that does not ask for it by name.
    razorpaysecret: { type: String, select: false },
  },
  { timestamps: true }
)

UserSchema.index({ username: 1 }, { unique: true, collation: CASE_INSENSITIVE })

export default models.User || model('User', UserSchema)
