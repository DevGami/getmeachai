import { GlassIcon } from '@/components/art/Glass'
import { Cover, Portrait } from '@/components/Pictures'

// All of these are % of the board's width, except the last, which is in ems.
const LETTERING_WIDTH = 40
const LETTERING_HEIGHT = 14
const LARGEST = 8
const CHARACTER_WIDTH = 0.7

/** Characters in the widest line once the words are spread over `lines` lines. */
function widestLine(words, lines) {
  const total = words.join(' ').length
  for (let width = Math.max(...words.map((word) => word.length)); width < total; width += 1) {
    let used = 1
    let length = 0
    for (const word of words) {
      if (length && length + 1 + word.length > width) {
        used += 1
        length = word.length
      } else {
        length += (length ? 1 : 0) + word.length
      }
    }
    if (used <= lines) return width
  }
  return total
}

/** Paints the name as large as one, two or three lines allow. */
function letterSize(name) {
  const words = name.split(/\s+/)
  const sizes = [1, 2, 3].map((lines) =>
    Math.min(LETTERING_WIDTH / (CHARACTER_WIDTH * widestLine(words, lines)), LETTERING_HEIGHT / lines)
  )
  return Math.min(Math.max(...sizes), LARGEST)
}

function PaintedCover() {
  return (
    <div className="rays flex h-full w-full items-end justify-center gap-[3%] overflow-hidden">
      {[0, 1, 2].map((i) => (
        <GlassIcon key={i} className={i === 1 ? 'h-[72%]' : 'h-[54%]'} line="#fff" />
      ))}
    </div>
  )
}

/** A creator's board. The same one is used on their page and in the dashboard preview. */
export default function Signboard({ creator, as: Name = 'p', onPortraitBroken, onCoverBroken }) {
  const { username, profilepic, coverpic } = creator
  const name = creator.name.trim() || username || 'Your name'

  return (
    <div className="@container">
      <div className="on-paint relative grid overflow-hidden bg-teal text-white @2xl:grid-cols-[minmax(0,1fr)_36%]">
        <div className="keyline relative flex items-center gap-[4cqw] px-8 py-9 @2xl:gap-[3cqw] @2xl:py-[3.4cqw] @2xl:pl-[4cqw]">
          <Portrait
            src={profilepic}
            name={name}
            onBroken={onPortraitBroken}
            className="size-[20cqw] max-w-48 shrink-0 rounded-full text-[min(10cqw,6rem)] ring-4 ring-sun ring-offset-4 ring-offset-teal max-h-48 @2xl:size-[13cqw] @2xl:text-[min(6.5cqw,6rem)]"
          />
          <div className="min-w-0">
            <Name
              className="lettering shaded text-[length:max(1.25rem,calc(var(--size)*1.4cqw))] text-sun [overflow-wrap:anywhere] @2xl:text-[length:max(1.25rem,calc(var(--size)*1cqw))]"
              style={{ '--size': letterSize(name) }}
            >
              {name}
            </Name>
            <p className="mt-3 text-lg font-semibold break-all">@{username || 'username'}</p>
          </div>
        </div>

        {/* The picture end of the board, cut on a slant with two painted stripes. */}
        <div className="relative order-first h-[30cqw] max-h-72 min-h-28 bg-sun @2xl:order-none @2xl:-ml-[5cqw] @2xl:h-full @2xl:max-h-none @2xl:[clip-path:polygon(22%_0,100%_0,100%_100%,0_100%)]">
          <div className="absolute inset-0 bottom-1.5 @2xl:bottom-0 @2xl:[clip-path:polygon(25%_0,100%_0,100%_100%,3%_100%)]">
            <Cover
              src={coverpic}
              onBroken={onCoverBroken}
              className="absolute inset-0 h-full w-full"
              fallback={<PaintedCover />}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
