// One glass is shown as ten rupees. The server only ever deals in rupees.
export const GLASS_PRICE = 10

export const rupees = (amount) => `₹${amount.toLocaleString('en-IN')}`

/** 10 → "1 glass", 35 → "3.5 glasses", 4 → "part of a glass" */
export function glassesText(amount) {
  const glasses = amount / GLASS_PRICE
  if (glasses < 1) return 'part of a glass'
  return `${glasses.toLocaleString('en-IN')} ${glasses === 1 ? 'glass' : 'glasses'}`
}
