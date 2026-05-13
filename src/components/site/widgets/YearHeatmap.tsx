import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isSameDay } from '@/lib/date-utils'
import { dayOfYear, daysInYear } from '@/lib/time-utils'

type Props = {
  today: Date
}

const WEEKDAY_LABELS = ['s', 'm', 't', 'w', 't', 'f', 's']
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const CELL = 10
const GAP = 2

type Cell =
  | { kind: 'blank' }
  | { kind: 'day'; date: Date; isToday: boolean; isPast: boolean }

export function YearHeatmap({ today }: Props) {
  const [year, setYear] = useState(today.getFullYear())

  const { columns, monthFirstCols } = useMemo(() => buildGrid(year, today), [year, today])

  const todayIdx = year === today.getFullYear() ? dayOfYear(today) : null
  const total = daysInYear(year)

  return (
    <section className="rounded-2xl border bg-card px-5 py-4 shadow-sm">
      <header className="flex items-center justify-between gap-4 mb-4">
        <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          year heatmap
        </h3>
        <div className="flex items-center gap-3 text-[11px] tabular-nums text-muted-foreground">
          {todayIdx && (
            <span className="lowercase">
              day {todayIdx} / {total}
            </span>
          )}
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => setYear((y) => y - 1)}>
              <ChevronLeft className="size-3.5" />
            </Button>
            <span className="min-w-[3ch] text-center text-foreground">{year}</span>
            <Button variant="ghost" size="icon-sm" onClick={() => setYear((y) => y + 1)}>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="overflow-x-auto pb-1">
        <div className="inline-block">
          {/* Month labels — absolutely positioned over the column grid */}
          <div className="relative h-3 mb-1 ml-[14px]">
            {MONTHS.map((label, mi) => {
              const startCol = monthFirstCols[mi]
              if (startCol === -1) return null
              return (
                <span
                  key={mi}
                  className="absolute top-0 text-[8px] uppercase tracking-wider text-muted-foreground/70 leading-3"
                  style={{ left: startCol * (CELL + GAP) }}
                >
                  {label}
                </span>
              )
            })}
          </div>

          <div className="flex gap-1">
            {/* Weekday axis */}
            <div className="flex flex-col gap-[2px] text-[8px] text-muted-foreground/40 w-[10px]">
              {WEEKDAY_LABELS.map((d, i) => (
                <span key={i} className="h-[10px] leading-[10px]">
                  {i === 1 || i === 3 || i === 5 ? d : ''}
                </span>
              ))}
            </div>

            {/* Day columns */}
            <div className="flex gap-[2px]">
              {columns.map((col, ci) => (
                <div key={ci} className="flex flex-col gap-[2px]">
                  {col.map((cell, ri) => (
                    <CellView key={ri} cell={cell} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-end gap-2 text-[9px] uppercase tracking-wider text-muted-foreground/60">
        <span>less</span>
        <div className="flex gap-[2px]">
          <span className="size-2 rounded-[2px] bg-foreground/10" />
          <span className="size-2 rounded-[2px] bg-foreground/25" />
          <span className="size-2 rounded-[2px] bg-accent" />
        </div>
        <span>today</span>
      </div>
    </section>
  )
}

function CellView({ cell }: { cell: Cell }) {
  if (cell.kind === 'blank') {
    return <div className="size-[10px]" aria-hidden />
  }
  if (cell.isToday) {
    return (
      <div
        title={cell.date.toDateString()}
        className="size-[10px] rounded-[2px] bg-accent ring-2 ring-accent/30"
      />
    )
  }
  return (
    <div
      title={cell.date.toDateString()}
      className={
        cell.isPast
          ? 'size-[10px] rounded-[2px] bg-foreground/25'
          : 'size-[10px] rounded-[2px] bg-foreground/10'
      }
    />
  )
}

function buildGrid(year: number, today: Date): { columns: Cell[][]; monthFirstCols: number[] } {
  const start = new Date(year, 0, 1)
  const startDayOfWeek = start.getDay()
  const days = daysInYear(year)

  const totalSlots = startDayOfWeek + days
  const cols = Math.ceil(totalSlots / 7)

  const columns: Cell[][] = []
  const monthFirstCols: number[] = Array(12).fill(-1)

  let slot = 0
  for (let c = 0; c < cols; c++) {
    const col: Cell[] = []
    for (let r = 0; r < 7; r++, slot++) {
      const dayIdx = slot - startDayOfWeek
      if (dayIdx < 0 || dayIdx >= days) {
        col.push({ kind: 'blank' })
        continue
      }
      const date = new Date(year, 0, 1 + dayIdx)
      const m = date.getMonth()
      if (date.getDate() === 1 && monthFirstCols[m] === -1) {
        monthFirstCols[m] = c
      }
      col.push({
        kind: 'day',
        date,
        isToday: isSameDay(date, today),
        isPast: date < today && !isSameDay(date, today),
      })
    }
    columns.push(col)
  }
  return { columns, monthFirstCols }
}
