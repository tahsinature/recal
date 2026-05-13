import { useMemo } from 'react'
import { moonPhase, moonPhaseEmoji, moonPhaseName } from '@/lib/time-utils'
import { ToolCard } from './ToolCard'

export function MoonPhaseWidget() {
  const today = useMemo(() => new Date(), [])
  const upcoming = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today)
      d.setDate(today.getDate() + i)
      const p = moonPhase(d)
      return { d, p, label: i === 0 ? 'Tonight' : new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d) }
    })
  }, [today])

  const phase = moonPhase(today)
  const illumination = Math.round(50 * (1 - Math.cos(phase * Math.PI * 2)))

  return (
    <ToolCard title="Moon phase" hint="tonight + next 6 nights">
      <div className="rounded-xl bg-gradient-to-b from-indigo-900 via-indigo-950 to-slate-950 px-4 py-6 text-center text-white">
        <div className="text-7xl leading-none">{moonPhaseEmoji(phase)}</div>
        <div className="mt-3 font-display text-2xl">{moonPhaseName(phase)}</div>
        <div className="mt-1 text-[11px] text-white/60 tabular-nums">{illumination}% illuminated</div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1">
        {upcoming.map((u, i) => (
          <div key={i} className="flex flex-col items-center rounded-md bg-muted/40 py-1.5">
            <div className="text-lg leading-none">{moonPhaseEmoji(u.p)}</div>
            <div className="mt-1 text-[10px] text-muted-foreground">{u.label}</div>
          </div>
        ))}
      </div>
    </ToolCard>
  )
}
