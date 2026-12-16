/** An aluminium stall kettle, upright, with its base centred on the origin. */
export function Kettle() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-62 -104C-82 -236 82 -236 62 -104" fill="none" stroke="var(--color-steel-deep)" strokeWidth="9" />
      <path d="M-34 -194Q0 -211 34 -194" fill="none" stroke="var(--color-pink)" strokeWidth="17" />

      <path d="M-84 -8C-136 -14 -140 -84 -174 -134L-150 -148C-122 -104 -112 -78 -72 -82Z" fill="var(--color-steel-deep)" />
      <path d="M-174 -134L-150 -148" stroke="var(--color-ink)" strokeWidth="5" />

      <path d="M-96 -6C-108 -64 -78 -108 -46 -122H46C78 -108 108 -64 96 -6Q0 14 -96 -6Z" fill="var(--color-steel)" />
      <path d="M46 -122C78 -108 108 -64 96 -6Q74 -1 48 2C66 -50 52 -100 18 -122Z" fill="var(--color-steel-deep)" />
      <path d="M-76 -40C-76 -72 -62 -92 -44 -103" fill="none" stroke="#fff" strokeWidth="8" />
      <path d="M-100 -32Q0 -14 100 -32L96 -6Q0 14 -96 -6Z" fill="var(--color-pink)" />
      <path d="M-101 -36Q0 -18 101 -36" fill="none" stroke="var(--color-sun)" strokeWidth="5" />

      <path d="M-52 -121C-46 -152 46 -152 52 -121Q0 -112 -52 -121Z" fill="var(--color-steel)" />
      <path d="M52 -121C50 -134 38 -141 22 -144Q30 -130 22 -117Q40 -118 52 -121Z" fill="var(--color-steel-deep)" />
      <circle cy="-154" r="11" fill="var(--color-ink)" />
    </g>
  )
}
