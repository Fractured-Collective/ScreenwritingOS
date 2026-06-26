'use client'

import { useTransition } from 'react'
import { resolveFeedback } from '@/app/actions/feedback'

interface FeedbackResolveToggleProps {
  id: string
  resolved: boolean
}

export function FeedbackResolveToggle({ id, resolved }: FeedbackResolveToggleProps) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      onClick={() => startTransition(async () => { await resolveFeedback(id, !resolved) })}
      disabled={isPending}
      title={resolved ? 'Mark unresolved' : 'Mark resolved'}
      className={`shrink-0 size-4 rounded border flex items-center justify-center transition-colors ${
        resolved
          ? 'bg-marquee-gold border-marquee-gold text-marquee-charcoal'
          : 'border-border hover:border-marquee-gold/60'
      }`}
    >
      {resolved && <span className="text-[9px] font-bold leading-none">✓</span>}
    </button>
  )
}
