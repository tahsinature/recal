import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buildMonthGrid, isSameDay } from '@/lib/date-utils'
import { ToolCard } from './ToolCard'

export function YearAtGlanceWidget() {
  const today = useMemo(() => new Date(), [])
  const [year, setYear] = useState(today.getFullYear())

  return (
    <ToolCard
      title="Year at a glance"
      hint={
        <span className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => setYear((y) => y - 1)}><ChevronLeft className="size-3.5" /></Button>
          <span className="font-display text-base text-foreground">{year}</span>
          <Button variant="ghost" size="icon-sm" onClick={() => setYear((y) => y + 1)}><ChevronRight className="size-3.5" /></Button>
        </span>
      }
    >
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {Array.from({ length: 12 }, (_, m) => (
          <MiniMonth key={m} year={year} month={m} today={today} />
        ))}
      </div>
    </ToolCard>
  )
}

function MiniMonth({ year, month, today }: { year: number; month: number; today: Date }) {
  const cells = buildMonthGrid(year, month, 0)
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date(year, month, 1))

  return (
    <div className="rounded-md bg-muted/30 p-1.5">
      <div className="mb-1 px-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {monthName}
      </div>
      <div className="grid grid-cols-7 gap-px text-[8px]">
        {cells.map((c, i) => {
          const isToday = isSameDay(c.date, today)
          return (
            <div
              key={i}
              className={
                'flex aspect-square items-center justify-center rounded ' +
                (isToday
                  ? 'bg-accent text-accent-foreground font-bold'
                  : c.inMonth
                  ? 'text-foreground/80'
                  : 'text-foreground/20')
              }
            >
              {c.day}
            </div>
          )
        })}
      </div>
    </div>
  )
}
