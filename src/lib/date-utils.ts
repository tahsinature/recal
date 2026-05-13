import type { DayLabelStyle, MonthNameStyle, WeekStart } from './types'

export function pad2(n: number) {
  return n < 10 ? `0${n}` : `${n}`
}

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

export function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1)
}

export function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

/** Returns 7 weekday short labels in the order dictated by weekStart and the chosen style. */
export function getDayLabels(locale: string, weekStart: WeekStart, style: DayLabelStyle) {
  const fmt = new Intl.DateTimeFormat(locale, { weekday: style })
  // Use a known week: 2024-01-07 was a Sunday
  const baseSunday = new Date(2024, 0, 7)
  const labels: string[] = []
  for (let i = 0; i < 7; i++) {
    const dayIdx = (i + weekStart) % 7
    const d = new Date(baseSunday)
    d.setDate(baseSunday.getDate() + dayIdx)
    labels.push(fmt.format(d))
  }
  return labels
}

export function getMonthName(locale: string, year: number, month: number, style: MonthNameStyle) {
  if (style === 'numeric') return `${pad2(month + 1)}`
  return new Intl.DateTimeFormat(locale, { month: style }).format(new Date(year, month, 1))
}

export function getYearString(locale: string, year: number) {
  return new Intl.DateTimeFormat(locale, { year: 'numeric' }).format(new Date(year, 0, 1))
}

export type CalendarCell = {
  date: Date
  iso: string
  day: number
  inMonth: boolean
  isWeekend: boolean
  weekOfYear: number
}

/**
 * Build a 6x7 grid of cells for a given month.
 * Includes leading/trailing days from neighboring months so the grid is always 42 cells.
 */
export function buildMonthGrid(year: number, month: number, weekStart: WeekStart): CalendarCell[] {
  const first = new Date(year, month, 1)
  const firstDow = first.getDay() // 0 = Sun
  const leading = (firstDow - weekStart + 7) % 7

  const cells: CalendarCell[] = []
  const start = new Date(year, month, 1 - leading)
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    const dow = d.getDay()
    cells.push({
      date: d,
      iso: toISODate(d),
      day: d.getDate(),
      inMonth: d.getMonth() === month,
      isWeekend: dow === 0 || dow === 6,
      weekOfYear: getISOWeek(d),
    })
  }
  return cells
}

export function chunkWeeks(cells: CalendarCell[]): CalendarCell[][] {
  const out: CalendarCell[][] = []
  for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7))
  return out
}

/** Trims rows that are entirely outside the current month (e.g. a final empty row). */
export function trimEmptyRows(weeks: CalendarCell[][]): CalendarCell[][] {
  return weeks.filter((w) => w.some((c) => c.inMonth))
}

/** ISO-8601 week number. */
export function getISOWeek(d: Date) {
  const target = new Date(d.valueOf())
  const dayNr = (d.getDay() + 6) % 7
  target.setDate(target.getDate() - dayNr + 3)
  const firstThursday = target.valueOf()
  target.setMonth(0, 1)
  if (target.getDay() !== 4) {
    target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7)
  }
  return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000)
}

export function daysBetween(a: Date, b: Date) {
  const ms = b.setHours(0, 0, 0, 0) - a.setHours(0, 0, 0, 0)
  return Math.round(ms / (1000 * 60 * 60 * 24))
}
