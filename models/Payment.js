import mongoose from 'mongoose'

const { Schema, model, models } = mongoose

const PaymentSchema = new Schema(
  {
    name: { type: String, required: true },
    to_user: { type: String, required: true },
    oid: { type: String, required: true, unique: true },
    message: { type: String },
    amount: { type: Number, required: true }, // rupees
    done: { type: Boolean, default: false },
  },
  { timestamps: true }
)

PaymentSchema.index({ to_user: 1, done: 1, amount: -1 })

export default models.Payment || model('Payment', PaymentSchema)
