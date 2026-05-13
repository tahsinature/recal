import { SiteHeader } from './SiteHeader'
import { WorldClocksWidget } from './widgets/WorldClocksWidget'
import { DaysBetweenWidget } from './widgets/DaysBetweenWidget'
import { DateMathWidget } from './widgets/DateMathWidget'
import { NextHolidaysWidget } from './widgets/NextHolidaysWidget'
import { MoonPhaseWidget } from './widgets/MoonPhaseWidget'
import { YearAtGlanceWidget } from './widgets/YearAtGlanceWidget'
import { OnThisDayWidget } from './widgets/OnThisDayWidget'
import { CountdownsWidget } from './widgets/CountdownsWidget'
import type { Route } from '@/hooks/useRoute'

type Props = {
  route: Route
  onNavigate: (r: Route) => void
}

export function Tools({ route, onNavigate }: Props) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader route={route} onNavigate={onNavigate} />

      <main className="flex-1 px-6 py-10">
        <div className="mx-auto max-w-6xl">
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Calendar toolkit</div>
          <h1 className="mt-2 font-display text-5xl">A little belt of useful tools.</h1>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            Quick utilities for the day-to-day: figure out a gap between two dates, see the moon tonight, watch the year tick by. Everything works offline and remembers your settings.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {/* Highlights: year-at-a-glance spans 2 cols on xl */}
            <div className="xl:col-span-2">
              <YearAtGlanceWidget />
            </div>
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
