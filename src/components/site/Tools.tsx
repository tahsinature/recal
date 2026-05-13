import { useState } from 'react'
import { SiteHeader } from './SiteHeader'
import { WorldClocksWidget } from './widgets/WorldClocksWidget'
import { DaysBetweenWidget } from './widgets/DaysBetweenWidget'
import { DateMathWidget } from './widgets/DateMathWidget'
import { NextHolidaysWidget } from './widgets/NextHolidaysWidget'
import { MoonPhaseWidget } from './widgets/MoonPhaseWidget'
import { YearHeatmap } from './widgets/YearHeatmap'
import { OnThisDayWidget } from './widgets/OnThisDayWidget'
import { CountdownsWidget } from './widgets/CountdownsWidget'
import type { Route } from '@/hooks/useRoute'

type Props = {
  route: Route
  onNavigate: (r: Route) => void
}

export function Tools({ route, onNavigate }: Props) {
  const [today] = useState(() => new Date())

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader route={route} onNavigate={onNavigate} />

      <main className="flex-1 px-5 py-10">
        <div className="mx-auto max-w-6xl">
          {/* Hero — slim, mono, terse */}
          <div className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            <span>toolkit</span>
            <span className="lowercase">offline · remembers your settings</span>
          </div>
          <h1 className="mt-3 text-2xl font-medium leading-tight md:text-3xl">
            A little belt of useful tools.
          </h1>

          {/* Year heatmap — full-width banner */}
          <div className="mt-8">
            <YearHeatmap today={today} />
          </div>

          {/* Widgets grid — single column-width cards */}
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <CountdownsWidget />
            <WorldClocksWidget />
            <DaysBetweenWidget />
            <DateMathWidget />
            <NextHolidaysWidget />
            <MoonPhaseWidget />
            <OnThisDayWidget />
          </div>
        </div>
      </main>
    </div>
  )
}
