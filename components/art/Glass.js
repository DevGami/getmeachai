import { useId } from 'react'

export const GLASS_WIDTH = 60
export const GLASS_HEIGHT = 84

const OUTER = 'M2 2H58L50.5 78Q30 85 9.5 78Z'
const INNER = 'M6 5H54L47.5 69Q30 74 12.5 69Z'
const LIQUID_TOP = 13
const LIQUID_HEIGHT = 62
const FLUTES = [16.5, 25.5, 34.5, 43.5]

/**
 * A cutting-chai glass, drawn at the origin of the parent <svg>.
 * `level` runs from 0 (empty) to 1 (full).
 */
export function Glass({ level = 1, line = 'var(--color-ink)', delay = 0, pouring = false }) {
  const clip = useId()
  return (
    <g>
      <clipPath id={clip}><path d={INNER} /></clipPath>
      <path d={OUTER} fill="#fff" fillOpacity="0.5" />
      <g clipPath={`url(#${clip})`}>
        <g
          className={pouring ? 'pour-fill' : 'liquid'}
          style={pouring ? undefined : {
            transform: `translateY(${(1 - level) * LIQUID_HEIGHT}px)`,
            transitionDelay: `${delay}ms`,
          }}
        >
          <rect y={LIQUID_TOP} width={GLASS_WIDTH} height={LIQUID_HEIGHT} fill="var(--color-chai)" />
          <rect x="39" y={LIQUID_TOP} width="21" height={LIQUID_HEIGHT} fill="var(--color-chai-deep)" />
          {/* An empty glass has no froth to show at the bottom. */}
          <rect y={LIQUID_TOP} width={GLASS_WIDTH} height="5" fill="var(--color-chai-foam)" opacity={level > 0 ? 1 : 0} />
        </g>
      </g>
      {FLUTES.map((x) => (
        <path key={x} d={`M${x} 40L${30 + (x - 30) * 0.82} 73`} stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      ))}
      <path d="M11 10L15 36" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
      <path d={OUTER} fill="none" stroke={line} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  )
}

/** A glass on its own, sized by its class. */
export function GlassIcon({ className, ...glass }) {
  return (
    <svg viewBox={`0 0 ${GLASS_WIDTH} ${GLASS_HEIGHT}`} className={className} aria-hidden="true">
      <Glass {...glass} />
    </svg>
  )
}
