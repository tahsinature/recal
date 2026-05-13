import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/calendar/Calendar'
import { defaultConfig } from '@/hooks/useCalendarStore'
import { THEMES } from '@/lib/themes'
import type { Route } from '@/hooks/useRoute'

type Props = {
  onLaunchStudio: (route: Route, themeId?: string) => void
}

const FEATURED = ['pastel', 'brutalist', 'magazine', 'neon', 'glass', 'sakura']

export function ThemeGallery({ onLaunchStudio }: Props) {
  const today = new Date()

  return (
    <section className="px-6 py-16 bg-muted/40 border-y">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Studio preview</div>
            <h2 className="mt-2 font-display text-4xl">Twelve themes, infinite variations.</h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Each one is a starting point — every color, font, radius, and spacing is yours to tweak. Click any preview to open it in the Studio.
            </p>
          </div>
          <Button variant="outline" onClick={() => onLaunchStudio('studio')}>
            Open Studio<ArrowRight />
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED.map((id) => {
            const theme = THEMES.find((t) => t.id === id)
            if (!theme) return null
            return (
              <button
                key={id}
                type="button"
                onClick={() => onLaunchStudio('studio', id)}
                className="group text-left transition-transform hover:-translate-y-0.5"
              >
                <div className="rounded-xl bg-card p-3 shadow-sm ring-1 ring-border transition-shadow group-hover:shadow-md">
                  <div className="rounded-md overflow-hidden">
                    <Calendar
                      year={today.getFullYear()}
                      month={today.getMonth()}
                      config={{
                        ...defaultConfig,
                        themeId: theme.id,
                        theme,
                        showAdjacentDays: false,
                        showToday: true,
                      }}
                      today={today}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between px-1">
                    <span className="text-xs font-medium">{theme.name}</span>
                    <ArrowRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
