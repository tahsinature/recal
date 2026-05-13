import { useRef, useState } from 'react'
import { Download, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/calendar/Calendar'
import { defaultConfig } from '@/hooks/useCalendarStore'
import { exportPng } from '@/components/export/pngExporter'
import { THEMES } from '@/lib/themes'
import type { Route } from '@/hooks/useRoute'
import type { CalendarConfig } from '@/lib/types'

type Props = {
  onLaunchStudio: (route: Route, themeId?: string) => void
}

export function ThisMonthCard({ onLaunchStudio }: Props) {
  const today = new Date()
  const ref = useRef<HTMLDivElement>(null)

  // Pick a "random theme" once per mount for delight.
  // Lazy useState initializer is the React-idiomatic place for nondeterminism.
  const [config] = useState<CalendarConfig>(() => {
    const t = THEMES[Math.floor(Math.random() * THEMES.length)]
    return {
      ...defaultConfig,
      themeId: t.id,
      theme: t,
      startYear: today.getFullYear(),
      startMonth: today.getMonth(),
      showAdjacentDays: true,
    }
  })

  async function downloadPng() {
    if (!ref.current) return
    await exportPng(ref.current, { scale: 3, filename: `recal-${today.toISOString().slice(0, 7)}.png` })
  }

  return (
    <section className="px-6 py-12">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_minmax(280px,360px)] items-center">
        <div ref={ref} className="rounded-2xl bg-card p-4 shadow-lg ring-1 ring-border/50">
          <Calendar
            year={today.getFullYear()}
            month={today.getMonth()}
            config={config}
            today={today}
          />
        </div>

        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">This month</div>
          <h2 className="mt-2 font-display text-4xl leading-tight">A calendar you can use right now.</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            One click and you have a PNG of the current month — drop it into a doc, Notion page, slide, or print. Want to customize colors, fonts, marks, or add multiple months? Take it into the Studio.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={downloadPng}><Download />Download PNG</Button>
            <Button variant="outline" onClick={() => onLaunchStudio('studio', config.themeId)}>
              <Wand2 />Customize in Studio
            </Button>
          </div>
          <p className="mt-4 text-[11px] text-muted-foreground/70">
            Theme: <span className="font-medium text-foreground/70">{config.theme.name}</span> · refresh the page for a different look
          </p>
        </div>
      </div>
    </section>
  )
}
