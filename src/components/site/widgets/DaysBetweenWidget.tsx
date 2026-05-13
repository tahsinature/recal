import { useMemo, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { diffInDays, weekdaysBetween } from '@/lib/time-utils'
import { toISODate, fromISODate } from '@/lib/date-utils'
import { ToolCard } from './ToolCard'

export function DaysBetweenWidget() {
  const today = useMemo(() => toISODate(new Date()), [])
  const [a, setA] = useState(today)
  const [b, setB] = useState(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + 1)
    return toISODate(d)
  })

  const da = fromISODate(a)
  const db = fromISODate(b)
  const days = diffInDays(da, db)
  const abs = Math.abs(days)
  const weeks = (abs / 7).toFixed(1)
  const weekdays = weekdaysBetween(da, db)
  const weekends = abs - weekdays

  return (
    <ToolCard title="Days between" hint="weekdays vs weekends">
      <div className="space-y-3">
        <div>
          <Label className="mb-1.5 block">From</Label>
          <Input type="date" value={a} onChange={(e) => setA(e.target.value)} className="text-xs" />
        </div>
        <div className="flex justify-center text-muted-foreground"><ArrowDown className="size-3.5" /></div>
        <div>
          <Label className="mb-1.5 block">To</Label>
          <Input type="date" value={b} onChange={(e) => setB(e.target.value)} className="text-xs" />
        </div>

        <div className="mt-4 rounded-lg bg-muted/40 p-3 text-center">
          <div className="font-display text-4xl leading-none">{abs}</div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            {abs === 1 ? 'day' : 'days'} · {weeks} weeks
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded bg-background py-1.5">
              <div className="font-display text-lg leading-none">{weekdays}</div>
              <div className="text-muted-foreground">weekdays</div>
            </div>
            <div className="rounded bg-background py-1.5">
              <div className="font-display text-lg leading-none">{weekends}</div>
              <div className="text-muted-foreground">weekends</div>
            </div>
          </div>
        </div>
      </div>
    </ToolCard>
  )
}
