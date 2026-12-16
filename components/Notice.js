"use client"
import { useEffect, useRef } from 'react'
import { GlassIcon } from '@/components/art/Glass'

/** Something went wrong: an empty glass, what happened, and what to do next. */
export default function Notice({ title, children }) {
  const box = useRef(null)
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest' })
  }, [title])

  return (
    <div ref={box} role="alert" className="flex items-center gap-4 border-l-8 border-pink bg-wall p-4">
      <GlassIcon level={0} className="h-12 shrink-0" />
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <p className="font-semibold">{title}</p>
        {children && <p className="mt-0.5">{children}</p>}
      </div>
    </div>
  )
}
