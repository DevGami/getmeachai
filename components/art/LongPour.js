import { Glass } from '@/components/art/Glass'
import { Kettle } from '@/components/art/Kettle'

/** The kettle held high, a metre of chai, and the glass at the bottom of it. */
export function LongPour({ className }) {
  return (
    <svg viewBox="0 0 520 690" className={className} aria-hidden="true">
      <path
        className="pour-stream"
        d="M112 176C98 182 94 204 94 240L97 610H106L108 240C108 212 114 198 128 190Z"
        fill="var(--color-chai-foam)"
      />
      <g transform="translate(336 196) rotate(-38)"><Kettle /></g>
      <g transform="translate(44 522) scale(2)"><Glass pouring line="#fff" /></g>
      <g transform="translate(196 522) scale(2)"><Glass line="#fff" /></g>
      <g transform="translate(348 522) scale(2)"><Glass line="#fff" level={0} /></g>
    </svg>
  )
}
