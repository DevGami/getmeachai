/** The stall's rolling shutter, with lettering painted across the slats. */
export function Shutter({ className, letterClass, children }) {
  return (
    <div aria-hidden="true" className={`flex flex-col ${className}`}>
      <div className="shutter flex flex-1 items-center justify-center overflow-hidden px-4">
        <p className={`lettering text-pink-deep ${letterClass}`}>{children}</p>
      </div>
      {/* Bottom rail with the pull handle. */}
      <div className="relative h-5 bg-steel-deep">
        <span className="absolute top-1/2 left-1/2 h-2 w-28 -translate-1/2 bg-ink" />
      </div>
    </div>
  )
}
