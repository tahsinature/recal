/** Day index in a year (1-based). */
export function dayOfYear(d: Date) {
  const start = new Date(d.getFullYear(), 0, 1)
  const diff = (d.getTime() - start.getTime()) + (start.getTimezoneOffset() - d.getTimezoneOffset()) * 60 * 1000
  return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1
}

export function daysInYear(year: number) {
  return ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) ? 366 : 365
}

export function daysRemainingInYear(d: Date) {
  return daysInYear(d.getFullYear()) - dayOfYear(d)
}

export function yearProgress(d: Date) {
  return dayOfYear(d) / daysInYear(d.getFullYear())
}

/** ISO-8601 week number. */
export function isoWeek(d: Date) {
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

/**
 * Approximate moon phase (0..1) — 0 / 1 new, 0.5 full, 0.25 first quarter, 0.75 last quarter.
 * Uses the well-known approximation against a known new moon (2000-01-06 18:14 UTC).
 */
export function moonPhase(d: Date) {
  const synodic = 29.530588853
  const ref = Date.UTC(2000, 0, 6, 18, 14, 0) // known new moon
  const days = (d.getTime() - ref) / 86_400_000
  const phase = ((days / synodic) % 1 + 1) % 1
  return phase
}

export function moonPhaseName(phase: number) {
  if (phase < 0.03 || phase > 0.97) return 'New Moon'
  if (phase < 0.22) return 'Waxing Crescent'
  if (phase < 0.28) return 'First Quarter'
  if (phase < 0.47) return 'Waxing Gibbous'
  if (phase < 0.53) return 'Full Moon'
  if (phase < 0.72) return 'Waning Gibbous'
  if (phase < 0.78) return 'Last Quarter'
  return 'Waning Crescent'
}

export function moonPhaseEmoji(phase: number) {
  if (phase < 0.03 || phase > 0.97) return '🌑'
  if (phase < 0.22) return '🌒'
  if (phase < 0.28) return '🌓'
  if (phase < 0.47) return '🌔'
  if (phase < 0.53) return '🌕'
  if (phase < 0.72) return '🌖'
  if (phase < 0.78) return '🌗'
  return '🌘'
}

export function fmtTimeInZone(d: Date, timeZone: string, locale = 'en-US') {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(d)
}

export function fmtDayInZone(d: Date, timeZone: string, locale = 'en-US') {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(d)
}

export function diffInDays(a: Date, b: Date) {
  const ms = stripTime(b).getTime() - stripTime(a).getTime()
  return Math.round(ms / 86_400_000)
}

function stripTime(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function weekdaysBetween(a: Date, b: Date) {
  const start = stripTime(a < b ? a : b)
  const end = stripTime(a < b ? b : a)
  let count = 0
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dow = d.getDay()
    if (dow !== 0 && dow !== 6) count++
  }
  return count
}
