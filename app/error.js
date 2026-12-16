"use client"
import ClosedStall from '@/components/ClosedStall'

export default function Error({ reset }) {
  return (
    <ClosedStall
      painted="चाय"
      title="Back in a minute"
      text="This page couldn't load because the service isn't answering. Please try again in a moment."
    >
      <button type="button" onClick={reset} className="btn">Try again</button>
    </ClosedStall>
  )
}
