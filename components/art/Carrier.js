import { Fragment } from 'react'
import { Glass, GLASS_HEIGHT, GLASS_WIDTH } from '@/components/art/Glass'

const WIDTH = 520
const TOP = 62 // the drawing starts here, just above the handle
const HEIGHT = 318
const PER_ROW = 5

// The back row sits higher and a little smaller, so every glass can be tapped.
const ROWS = [
  { base: 252, scale: 1.12, gap: 92 },
  { base: 372, scale: 1.24, gap: 98 },
]

export const CARRIER_SIZE = ROWS.length * PER_ROW

const SLOTS = ROWS.flatMap(({ base, scale, gap }, row) =>
  Array.from({ length: PER_ROW }, (_, i) => ({
    row,
    scale,
    base,
    x: WIDTH / 2 + (i - (PER_ROW - 1) / 2) * gap,
  }))
)

/** Where each glass can be tapped, as percentages of the drawing. */
export const TAP_AREAS = SLOTS.map(({ x, base, scale, row }) => {
  const height = GLASS_HEIGHT * scale
  return {
    left: `${((x - ROWS[row].gap / 2) / WIDTH) * 100}%`,
    width: `${(ROWS[row].gap / WIDTH) * 100}%`,
    top: `${((base - height - 4 - TOP) / HEIGHT) * 100}%`,
    height: `${((height + 8) / HEIGHT) * 100}%`,
  }
})

function Row({ row, levels, wire, line }) {
  const slots = SLOTS.map((slot, i) => ({ ...slot, i })).filter((slot) => slot.row === row)
  const { base } = ROWS[row]
  const ring = (x, scale, side) =>
    `M${x - 33 * scale} ${base - 46}A${33 * scale} 9 0 0 ${side} ${x + 33 * scale} ${base - 46}`

  return slots.map(({ i, x, scale }) => (
    <Fragment key={i}>
      <path d={ring(x, scale, 1)} stroke={wire} />
      <g transform={`translate(${x - (GLASS_WIDTH * scale) / 2} ${base - GLASS_HEIGHT * scale + 3}) scale(${scale})`}>
        <Glass level={levels[i]} line={line} delay={(i % PER_ROW) * 35} />
      </g>
      <path d={ring(x, scale, 0)} stroke={wire} />
    </Fragment>
  ))
}

/** The wire carrier that takes ten glasses down the lane. `levels` fills them. */
export function Carrier({ levels, wire = 'var(--color-teal)', line = 'var(--color-ink)', className }) {
  return (
    <svg viewBox={`0 ${TOP} ${WIDTH} ${HEIGHT}`} className={className} aria-hidden="true">
      <g fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 326V126Q9 76 60 76H460Q511 76 511 126V326" stroke={wire} strokeWidth="6" />
        <path d="M196 76H324" stroke="var(--color-pink)" strokeWidth="20" />
        <path d="M30 206H490M30 252H490M30 206V252M490 206V252" stroke={wire} />
        <path d="M30 206L9 326M490 206L511 326M30 252L9 374M490 252L511 374" stroke={wire} />
        <Row row={0} levels={levels} wire={wire} line={line} />
        <Row row={1} levels={levels} wire={wire} line={line} />
        <path d="M9 326V374H511V326" stroke={wire} strokeWidth="6" />
      </g>
    </svg>
  )
}
