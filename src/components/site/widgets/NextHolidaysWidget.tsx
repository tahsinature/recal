import { useMemo, useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { COUNTRIES, getHolidays } from '@/lib/holidays'
import { fromISODate } from '@/lib/date-utils'
import { diffInDays } from '@/lib/time-utils'
import { ToolCard } from './ToolCard'

export function NextHolidaysWidget() {
  const [country, setCountry] = useState('US')
  const today = useMemo(() => new Date(), [])

  const upcoming = useMemo(() => {
    const list = [
      ...getHolidays(country, today.getFullYear()),
      ...getHolidays(country, today.getFullYear() + 1),
    ]
      .map((h) => ({ ...h, daysAway: diffInDays(today, fromISODate(h.date)) }))
      .filter((h) => h.daysAway >= 0)
      .sort((a, b) => a.daysAway - b.daysAway)
      .slice(0, 4)
    return list
  }, [country, today])

  return (
    <ToolCard title="Next holidays" hint={`${COUNTRIES.find((c) => c.code === country)?.flag ?? ''} upcoming`}>
      <div className="space-y-3">
        <div>
          <Label className="mb-1.5 block">Country</Label>
          <Select value={country} onValueChange={setCountry}>
            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {COUNTRIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  <span className="mr-2">{c.flag}</span>{c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <ul className="space-y-1.5">
          {upcoming.map((h) => {
            const d = fromISODate(h.date)
            const dateLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', weekday: 'short' }).format(d)
            return (
              <li key={h.date} className="flex items-center justify-between rounded-md bg-muted/40 px-3 py-2">
                <div>
                  <div className="text-sm font-medium">{h.name}</div>
                  <div className="text-[11px] text-muted-foreground">{dateLabel}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-xl tabular-nums leading-none">{h.daysAway}</div>
                  <div className="text-[10px] text-muted-foreground">
                    {h.daysAway === 0 ? 'today' : h.daysAway === 1 ? 'day' : 'days'}
                  </div>
                </div>
              </li>
            )
          })}
          {upcoming.length === 0 && (
            <li className="text-xs text-muted-foreground text-center py-3">No upcoming holidays in dataset.</li>
          )}
        </ul>
      </div>
    </ToolCard>
  )
}
