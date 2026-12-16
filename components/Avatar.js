/* eslint-disable @next/next/no-img-element */
"use client"
import { useState } from 'react'

// Creators can link any image host, so these are plain <img> tags: sending
// arbitrary URLs through the Next.js image optimizer would make it an open proxy.
export function Avatar({ src, name, className = '' }) {
    const [failedSrc, setFailedSrc] = useState(null)
    if (!src || failedSrc === src) {
        return (
            <div role="img" aria-label={`${name}'s profile`} className={`flex items-center justify-center bg-gradient-to-br from-orange-500 to-purple-600 font-bold text-white ${className}`}>
                {(name || '?').charAt(0).toUpperCase()}
            </div>
        )
    }
    return <img src={src} alt={`${name}'s profile`} referrerPolicy="no-referrer" onError={() => setFailedSrc(src)} className={`object-cover ${className}`} />
}

export function Cover({ src, className = '' }) {
    const [failedSrc, setFailedSrc] = useState(null)
    if (!src || failedSrc === src) {
        return <div className={`bg-gradient-to-r from-slate-800 via-purple-900 to-slate-800 ${className}`} />
    }
    return <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailedSrc(src)} className={`object-cover ${className}`} />
}
