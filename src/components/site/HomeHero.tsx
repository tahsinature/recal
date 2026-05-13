import { ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { Calendar } from '@/components/calendar/Calendar'
import { defaultConfig } from '@/hooks/useCalendarStore'
import { useDarkMode } from '@/hooks/useDarkMode'
import { useTick } from '@/hooks/useTick'
import { PngExportMenu } from '@/components/export/PngExportMenu'
import { THEMES } from '@/lib/themes'
import {
  dayOfYear,
  daysInYear,
  daysRemainingInYear,
  isoWeek,
  moonPhase,
  moonPhaseEmoji,
  moonPhaseName,
  yearProgress,
} from '@/lib/time-utils'
import type { CalendarConfig, Theme } from '@/lib/types'
import type { Route } from '@/hooks/useRoute'

type Props = {
  onLaunchStudio: (route: Route, themeId?: string) => void
}

const DARK_THEME_IDS = new Set(['noir', 'neon'])
const LIGHT_THEMES: Theme[] = THEMES.filter((t) => !DARK_THEME_IDS.has(t.id))
const DARK_THEMES: Theme[] = THEMES.filter((t) => DARK_THEME_IDS.has(t.id))

function pad(n: number, w = 3) {
  return String(n).padStart(w, '0')
}

export function HomeHero({ onLaunchStudio }: Props) {
  const now = useTick(1000)
  const [today] = useState(() => new Date())
  const dark = useDarkMode()
  const ref = useRef<HTMLDivElement>(null)

  // Pre-roll one random theme per pool; swap by UI mode at render-time.
  const [lightIdx] = useState(() => Math.floor(Math.random() * LIGHT_THEMES.length))
  const [darkIdx] = useState(() => Math.floor(Math.random() * DARK_THEMES.length))
  const theme = dark ? DARK_THEMES[darkIdx] : LIGHT_THEMES[lightIdx]

  const config: CalendarConfig = useMemo(
    () => ({
      ...defaultConfig,
      themeId: theme.id,
      theme,
      months: [{ year: today.getFullYear(), month: today.getMonth() }],
      showAdjacentDays: true,
    }),
    [theme, today]
  )

  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(now).toUpperCase()
  const month = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(now).toUpperCase()
  const day = now.getDate()
  const year = now.getFullYear()
  const time = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now)
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  const phase = moonPhase(now)
  const progress = yearProgress(now)

  const filename = `recal-${today.toISOString().slice(0, 7)}.png`
  const getEl = useCallback(() => ref.current, [])

  return (
    <section className="px-4 sm:px-5 pt-8 md:pt-12 pb-8 md:pb-10">
      <div className="mx-auto max-w-6xl">
        {/* Status line */}
        <div className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <div className="flex gap-3">
            <span>{weekday}</span>
            <span className="text-muted-foreground/40">·</span>
            <span className="truncate max-w-[10rem] sm:max-w-none">{tz}</span>
          </div>
          <span className="tabular-nums">{time}</span>
        </div>

        <div className="mt-5 md:mt-6 grid grid-cols-1 gap-6 md:gap-10 lg:grid-cols-[1.2fr_1fr]">
          {/* Left column: date + stats */}
          <div>
            <div className="flex items-baseline gap-3">
              <h1 className="text-5xl font-medium leading-none tracking-tighter md:text-6xl">
                {month} <span className="text-accent">{day}</span>
              </h1>
              <span className="text-base text-muted-foreground tabular-nums">{year}</span>
            </div>

            {/* Stats: tight tabular row */}
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 text-[12px] sm:grid-cols-4">
              <Stat term="DAY" value={pad(dayOfYear(now))} hint={`/${daysInYear(year)}`} />
              <Stat term="WEEK" value={pad(isoWeek(now), 2)} hint="/52" />
              <Stat term="LEFT" value={pad(daysRemainingInYear(now))} hint="days" />
              <Stat term="MOON" value={moonPhaseEmoji(phase)} hint={moonPhaseName(phase).split(' ')[0].toLowerCase()} />
            </dl>

            <div className="mt-8 flex flex-wrap gap-3 text-[12px]">
              <PngExportMenu
                getEl={getEl}
                scale={3}
                filename={filename}
                trigger={
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded border border-foreground/15 bg-foreground/5 px-3 py-1.5 transition-colors hover:bg-foreground/10"
                  >
                    <Download className="size-3.5" />
                    <span className="lowercase">png</span>
                    <ChevronDown className="size-3 opacity-60" />
                  </button>
                }
              />

              <button
                type="button"
                onClick={() => onLaunchStudio('studio', theme.id)}
                className="group inline-flex items-center gap-1.5 rounded bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90"
              >
                <span className="lowercase">customize</span>
                <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>

            <p className="mt-4 text-[11px] text-muted-foreground/70">
              theme: <span className="text-foreground/70 lowercase">{theme.name}</span> · refresh for a different look
            </p>
          </div>

          {/* Right column: compact calendar. The export ref sits on the inner
              div so the wrapper's UI chrome (padding, ring, rounded corners)
              isn't baked into the PNG. */}
          <div className="rounded-md bg-card p-2 ring-1 ring-border/60 lg:max-w-[360px] lg:justify-self-end">
            <div ref={ref}>
              <Calendar
                year={today.getFullYear()}
                month={today.getMonth()}
                config={config}
                today={today}
              />
            </div>
          </div>
        </div>

        {/* Year progress — hairline bar with month ticks */}
        <YearProgressLine progress={progress} year={year} today={today} />
      </div>
    </section>
  )
}

function Stat({ term, value, hint }: { term: string; value: string; hint: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">{term}</dt>
      <dd className="flex items-baseline gap-1.5">
        <span className="text-xl tabular-nums">{value}</span>
        <span className="text-[11px] text-muted-foreground">{hint}</span>
      </dd>
    </div>
  )
}

function YearProgressLine({ progress, year, today }: { progress: number; year: number; today: Date }) {
  const monthTicks = Array.from({ length: 13 }, (_, i) => (i / 12) * 100)
  const month = today.getMonth()
  return (
    <div className="mt-12">
      <div className="flex items-baseline justify-between text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
        <span>{year}</span>
        <span className="tabular-nums">{(progress * 100).toFixed(1)}%</span>
      </div>
      <div className="relative mt-2 h-px w-full bg-border">
        <div
          className="absolute left-0 top-0 h-px bg-foreground/40"
          style={{ width: `${progress * 100}%` }}
        />
        <div
          className="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-background"
          style={{ left: `${progress * 100}%` }}
          aria-hidden
        />
        {monthTicks.map((p, i) => (
          <span
            key={i}
            className="absolute top-1/2 h-1.5 w-px -translate-y-1/2 bg-border"
            style={{ left: `${p}%` }}
            aria-hidden
          />
        ))}
      </div>
      <div className="mt-2 grid grid-cols-12 text-[9px] uppercase tracking-wider text-muted-foreground/60">
        {['j', 'f', 'm', 'a', 'm', 'j', 'j', 'a', 's', 'o', 'n', 'd'].map((m, i) => (
          <span key={i} className={i === month ? 'text-foreground' : ''}>
            {m}
          </span>
        ))}
      </div>
    </div>
  )
}
