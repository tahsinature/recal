import { ArrowUpRight } from 'lucide-react'
import { Calendar } from '@/components/calendar/Calendar'
import { defaultConfig } from '@/hooks/useCalendarStore'
import { THEMES } from '@/lib/themes'
import type { Route } from '@/hooks/useRoute'

type Props = {
  onLaunchStudio: (route: Route, themeId?: string) => void
}

const FEATURED = ['minimal', 'noir', 'pastel', 'brutalist', 'magazine', 'neon']

export function ThemeStrip({ onLaunchStudio }: Props) {
  const today = new Date()
  return (
    <section className="border-y bg-muted/20 px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <span>themes / {FEATURED.length} of {THEMES.length}</span>
          <button
            type="button"
            onClick={() => onLaunchStudio('studio')}
            className="group inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            <span>open all</span>
            <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {FEATURED.map((id) => {
            const theme = THEMES.find((t) => t.id === id)
            if (!theme) return null
            return (
              <button
                key={id}
                type="button"
                onClick={() => onLaunchStudio('studio', id)}
                className="group flex h-full flex-col gap-2 text-left"
              >
                <div className="rounded-md overflow-hidden ring-1 ring-border/60 transition-shadow group-hover:ring-foreground/20">
                  <Calendar
                    year={today.getFullYear()}
                    month={today.getMonth()}
                    config={{
                      ...defaultConfig,
                      themeId: theme.id,
                      theme: {
                        ...theme,
                        cardPadding: 10,
                        fontSizeHeader: 11,
                        fontSizeBase: 9,
                        fontSizeDayLabel: 7,
                        cellPaddingY: 3,
                      },
                      showAdjacentDays: false,
                    }}
                    today={today}
                  />
                </div>
                <span className="mt-auto text-[10px] uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors">
                  {theme.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
