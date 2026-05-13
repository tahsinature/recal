import { useMemo } from 'react'
import { getFactsForToday } from '@/lib/on-this-day'
import { ToolCard } from './ToolCard'

export function OnThisDayWidget() {
  const today = useMemo(() => new Date(), [])
  const facts = getFactsForToday(today)
  const dateLabel = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(today)

  return (
    <ToolCard title="On this day" hint={dateLabel}>
      {facts.length > 0 ? (
        <ul className="space-y-2.5">
          {facts.map((f, i) => (
            <li key={i} className="flex gap-3 rounded-lg bg-muted/40 p-3">
              <span className="font-display text-2xl leading-none text-accent tabular-nums">{f.year}</span>
              <span className="text-xs leading-relaxed text-foreground/80">{f.text}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted-foreground italic">
          Nothing in our little book today. Recal's "on this day" data is curated and intentionally small — a sprinkle, not an encyclopedia.
        </p>
      )}
    </ToolCard>
  )
}
