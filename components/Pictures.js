/* eslint-disable @next/next/no-img-element */
"use client"
import { useState } from 'react'

// Creators can link any image host, so these are plain <img> tags: sending
// arbitrary URLs through the Next.js image optimizer would make it an open proxy.
function Picture({ src, alt, className, fallback, onBroken }) {
  const [brokenSrc, setBrokenSrc] = useState(null)
  if (!src || brokenSrc === src) return fallback

  const markBroken = () => {
    setBrokenSrc(src)
    onBroken?.(src)
  }
  return (
    <img
      key={src}
      // An image can fail before React attaches onError, so check on mount too.
      ref={(img) => { if (img?.complete && img.naturalWidth === 0) markBroken() }}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={markBroken}
      className={`object-cover ${className}`}
    />
  )
}

export function Portrait({ src, name, className = '', onBroken }) {
  const alt = `${name}'s profile`
  const initial = [...(name || '?')][0].toUpperCase()
  return (
    <Picture
      src={src}
      alt={alt}
      className={className}
      onBroken={onBroken}
      fallback={
        <div role="img" aria-label={alt} className={`lettering flex items-center justify-center bg-pink text-white ${className}`}>
          {initial}
        </div>
      }
    />
  )
}

export function Cover({ src, className = '', fallback, onBroken }) {
  return <Picture src={src} alt="" className={className} fallback={fallback} onBroken={onBroken} />
}
