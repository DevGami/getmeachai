"use client"
import { useState } from 'react'
import GlassPicker from '@/components/GlassPicker'

/** The real amount picker, loose on the home page so visitors can try it. */
export default function TryTheCarrier() {
  const [amount, setAmount] = useState('30')
  return <GlassPicker amount={amount} onPick={setAmount} />
}
