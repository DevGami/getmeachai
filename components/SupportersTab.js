import { GLASS_PRICE, glassesText, rupees } from '@/components/price'

const GATE = 5
const MAX_TALLIED = 20

/** Whole glasses, few enough to count at a glance. */
const canTally = (amount) => amount % GLASS_PRICE === 0 && amount <= MAX_TALLIED * GLASS_PRICE

/** Glasses counted the way a stall does it: four strokes and a slash. */
function Tally({ amount }) {
  const glasses = amount / GLASS_PRICE

  const gates = Array.from({ length: Math.ceil(glasses / GATE) }, (_, i) => Math.min(glasses - i * GATE, GATE))
  return (
    <span className="flex flex-wrap justify-end gap-x-2.5 gap-y-1" aria-hidden="true">
      {gates.map((count, i) => (
        <svg key={i} viewBox={`0 0 ${count === GATE ? 34 : count * 7.5 + 2} 26`} className="h-6" fill="none" stroke="var(--color-pink)" strokeWidth="2.75" strokeLinecap="round">
          {[5, 12.5, 20, 27.5].slice(0, count).map((x, j) => (
            <path key={x} d={`M${x + (j % 2)} ${3 + (j % 3)}L${x - 1} ${23 - (j % 2)}`} />
          ))}
          {count === GATE && <path d="M2 20L32 6" />}
        </svg>
      ))}
    </span>
  )
}

function Row({ name, note, amount, children }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-steel py-3.5 pr-5 pl-[3.75rem]">
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <p className="font-semibold">{name}</p>
        {note && <p>{note}</p>}
      </div>
      <div className="flex max-w-20 flex-col sm:max-w-40 items-end gap-1 text-right">
        <p className="text-lg leading-7 font-extrabold tabular-nums">{rupees(amount)}</p>
        {children}
      </div>
    </li>
  )
}

/** The stall's running tab: the largest payments, then everything else, then the total. */
export default function SupportersTab({ supporters, stats, name }) {
  const listed = supporters.reduce((sum, p) => sum + p.amount, 0)
  const others = stats.count - supporters.length

  return (
    <section aria-labelledby="tab-heading">
      <h2 id="tab-heading" className="lettering text-4xl text-teal">On the tab</h2>
      <p className="mt-2">
        {others > 0 ? `The ${supporters.length} largest payments to ${name}.` : `Everyone who has bought ${name} a chai.`}
      </p>

      <div className="khata mt-5 border-t-8 border-teal">
        {supporters.length === 0 ? (
          <p className="py-10 pr-6 pl-[3.75rem] text-lg">Nothing on the tab yet. Buy the first glass and your name goes here.</p>
        ) : (
          <>
            <ul>
              {supporters.map((p) => (
                <Row key={p.id} name={p.name} note={p.message} amount={p.amount}>
                  {canTally(p.amount) && <Tally amount={p.amount} />}
                  <span className={canTally(p.amount) ? 'sr-only' : 'text-[0.9375rem]'}>{glassesText(p.amount)}</span>
                </Row>
              ))}
              {others > 0 && (
                <Row name={`${others} smaller ${others === 1 ? 'payment' : 'payments'}`} amount={stats.raised - listed} />
              )}
            </ul>
            <p className="flex items-baseline justify-between gap-4 py-4 pr-5 pl-[3.75rem]">
              <span className="font-semibold">
                {stats.count} {stats.count === 1 ? 'payment' : 'payments'}, total raised
              </span>
              <span className="lettering text-3xl text-teal">{rupees(stats.raised)}</span>
            </p>
          </>
        )}
      </div>
    </section>
  )
}
