import { Shutter } from '@/components/art/Shutter'

/** A stall with its shutter down: used by the 404 and error pages. */
export default function ClosedStall({ painted, title, text, children }) {
  return (
    <div className="flex flex-1 flex-col bg-teal text-white">
      <Shutter className="min-h-[38vh] flex-1" letterClass="text-[clamp(5rem,25vw,19rem)]">{painted}</Shutter>
      <div className="on-paint wrap flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-10">
        <div className="max-w-xl">
          <h1 className="lettering text-4xl text-sun sm:text-5xl">{title}</h1>
          <p className="mt-4 text-lg">{text}</p>
        </div>
        {children}
      </div>
    </div>
  )
}
