"use client"
import { CARRIER_SIZE, Carrier, TAP_AREAS } from '@/components/art/Carrier'
import { GLASS_PRICE, glassesText, rupees } from '@/components/price'

/**
 * Choose an amount by tapping glasses in the carrier. Any other amount fills the
 * glasses as far as it goes, so ₹35 is three and a half.
 */
export default function GlassPicker({ amount, onPick }) {
  const value = Number(amount) > 0 ? Number(amount) : 0
  const glasses = value / GLASS_PRICE
  const levels = TAP_AREAS.map((_, i) => Math.min(Math.max(glasses - i, 0), 1))
  const extra = glasses - CARRIER_SIZE

  return (
    <fieldset className="min-w-0">
      <legend className="text-lg font-semibold">How many glasses? Each one is {rupees(GLASS_PRICE)}.</legend>

      <div className="relative mx-auto mt-3 max-w-[520px]">
        <Carrier levels={levels} className="block w-full" />
        {TAP_AREAS.map((area, i) => {
          const price = (i + 1) * GLASS_PRICE
          return (
            <input
              key={price}
              type="radio"
              name="glasses"
              value={price}
              checked={value === price}
              onChange={() => onPick(String(price))}
              aria-label={`${glassesText(price)}, ${rupees(price)}`}
              style={area}
              className="absolute cursor-pointer appearance-none rounded-[3px] focus-visible:outline-offset-0"
            />
          )
        })}
      </div>

      <p aria-live="polite" className="mt-4 flex min-h-16 flex-wrap items-baseline gap-x-4">
        {value > 0 ? (
          <>
            <span className="lettering text-6xl text-pink-deep">{rupees(value)}</span>
            <span className="text-lg font-semibold">
              {glassesText(value)}
              {extra > 0 && ', more than one carrier holds'}
            </span>
          </>
        ) : (
          <span className="text-lg">Tap a glass to fill it.</span>
        )}
      </p>
    </fieldset>
  )
}
