import { useTick } from '@/hooks/useTick'
import { dayOfYear, daysInYear, daysRemainingInYear, isoWeek, yearProgress, moonPhase, moonPhaseEmoji, moonPhaseName } from '@/lib/time-utils'

export function HeroToday() {
  const now = useTick(1000)

  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(now)
  const month = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(now)
  const day = now.getDate()
  const year = now.getFullYear()
  const time = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now)
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  const progress = yearProgress(now)
  const phase = moonPhase(now)

  return (
    <section className="px-6 pt-10 pb-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {weekday} · {tz}
            </div>
            <h1 className="font-display mt-2 text-7xl leading-none tracking-tight md:text-9xl">
              {month} <span className="text-accent">{day}</span>
            </h1>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-display text-3xl leading-none">{year}</span>
              <span className="text-muted-foreground tabular-nums text-sm">{time}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 self-end lg:w-[380px]">
            <Stat label="Day of year" value={`${dayOfYear(now)}`} hint={`of ${daysInYear(year)}`} />
            <Stat label="ISO week" value={`${isoWeek(now)}`} hint={`of 52`} />
            <Stat label="Days remaining" value={`${daysRemainingInYear(now)}`} hint="this year" />
            <Stat label="Tonight" value={moonPhaseEmoji(phase)} hint={moonPhaseName(phase)} />
          </div>
        </div>

        <div className="mt-8 space-y-2">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-medium text-muted-foreground">{year} progress</span>
            <span className="tabular-nums text-muted-foreground">{(progress * 100).toFixed(1)}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-out"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 flex items-baseline gap-1.5 font-display">
        <span className="text-2xl leading-none">{value}</span>
        <span className="text-[11px] text-muted-foreground">{hint}</span>
      </div>
    </div>
  )
}
