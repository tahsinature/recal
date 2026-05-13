import type { MarkedDate } from './types'
import { fromISODate, toISODate } from './date-utils'

/** Return every ISO date string covered by a mark (single, range, or multi). */
export function expandMarkDates(mark: MarkedDate): string[] {
  if (mark.kind === 'single') return [mark.date]
  if (mark.kind === 'multi') return mark.dates
  // range — inclusive of start and end
  if (!mark.start || !mark.end) return []
  const start = fromISODate(mark.start)
  const end = fromISODate(mark.end)
  if (end < start) return []
  const out: string[] = []
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    out.push(toISODate(d))
  }
  return out
}

/** Whether a mark applies to a given ISO date. */
export function isMarkedOnDate(mark: MarkedDate, iso: string): boolean {
  if (mark.kind === 'single') return mark.date === iso
  if (mark.kind === 'multi') return mark.dates.includes(iso)
  // string ISO comparison works for YYYY-MM-DD
  return iso >= mark.start && iso <= mark.end
}

/** Format the mark's date(s) for a footer line. */
export function formatMarkDates(mark: MarkedDate, locale: string): string {
  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, opts).format(fromISODate(iso))

  if (mark.kind === 'single') {
    return fmt(mark.date, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  if (mark.kind === 'range') {
    const a = fromISODate(mark.start)
    const b = fromISODate(mark.end)
    const sameYear = a.getFullYear() === b.getFullYear()
    const sameMonth = sameYear && a.getMonth() === b.getMonth()
    if (sameMonth) {
      const month = new Intl.DateTimeFormat(locale, { month: 'short' }).format(a)
      return `${month} ${a.getDate()}–${b.getDate()}, ${a.getFullYear()}`
    }
    if (sameYear) {
      return `${fmt(mark.start, { month: 'short', day: 'numeric' })} – ${fmt(mark.end, { month: 'short', day: 'numeric', year: 'numeric' })}`
    }
    return `${fmt(mark.start, { month: 'short', day: 'numeric', year: 'numeric' })} – ${fmt(mark.end, { month: 'short', day: 'numeric', year: 'numeric' })}`
  }

  // multi
  const dates = [...mark.dates].sort()
  if (dates.length === 0) return ''
  if (dates.length <= 4) {
    return dates.map((d) => fmt(d, { month: 'short', day: 'numeric' })).join(', ')
  }
  return (
    dates
      .slice(0, 3)
      .map((d) => fmt(d, { month: 'short', day: 'numeric' }))
      .join(', ') + ` + ${dates.length - 3} more`
  )
}

/** The earliest ISO date this mark refers to (used for chronological sorting). */
export function firstMarkDate(m: MarkedDate): string {
  if (m.kind === 'single') return m.date
  if (m.kind === 'range') return m.start
  if (!m.dates.length) return '9999-12-31' // empty multi sorts last
  return [...m.dates].sort()[0]
}

/** Default empty mark for a given kind, used when toggling modes in the UI. */
export function emptyMarkForKind(
  kind: MarkedDate['kind'],
  fallbackDate: string
): { kind: 'single'; date: string } | { kind: 'range'; start: string; end: string } | { kind: 'multi'; dates: string[] } {
  if (kind === 'single') return { kind: 'single', date: fallbackDate }
  if (kind === 'range') return { kind: 'range', start: fallbackDate, end: fallbackDate }
  return { kind: 'multi', dates: [fallbackDate] }
}
