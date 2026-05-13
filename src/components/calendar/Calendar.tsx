import { useMemo } from 'react'
import type { CalendarConfig, MarkedDate } from '@/lib/types'
import {
  buildMonthGrid,
  chunkWeeks,
  getDayLabels,
  getMonthName,
  getYearString,
  isSameDay,
  toISODate,
  trimEmptyRows,
} from '@/lib/date-utils'
import { fontStack } from '@/lib/fonts'
import { getHolidays } from '@/lib/holidays'
import { CalendarHeader } from './CalendarHeader'
import { DayCell } from './DayCell'

type Props = {
  year: number
  month: number
  config: CalendarConfig
  today: Date
}

export function Calendar({ year, month, config, today }: Props) {
  const { theme } = config

  const dayLabels = useMemo(
    () => getDayLabels(config.locale, config.weekStart, config.dayLabelStyle),
    [config.locale, config.weekStart, config.dayLabelStyle]
  )

  const cells = useMemo(() => buildMonthGrid(year, month, config.weekStart), [year, month, config.weekStart])
  const weeks = useMemo(() => {
    const all = chunkWeeks(cells)
    return config.showAdjacentDays ? all : trimEmptyRows(all)
  }, [cells, config.showAdjacentDays])

  const markedByDate = useMemo(() => {
    const map = new Map<string, MarkedDate>()
    for (const m of config.markedDates) map.set(m.date, m)
    return map
  }, [config.markedDates])

  const holidays = useMemo(() => {
    if (!config.showHolidays || !config.holidayCountry) return new Map<string, string>()
    const out = new Map<string, string>()
    for (const h of getHolidays(config.holidayCountry, year)) out.set(h.date, h.name)
    // Also include holidays from neighboring years for adjacent days
    for (const h of getHolidays(config.holidayCountry, year - 1)) out.set(h.date, h.name)
    for (const h of getHolidays(config.holidayCountry, year + 1)) out.set(h.date, h.name)
    return out
  }, [config.showHolidays, config.holidayCountry, year])

  const monthName = getMonthName(config.locale, year, month, config.monthNameStyle)
  const yearStr = getYearString(config.locale, year)

  const showWeekNumberCol = config.showWeekNumbers

  return (
    <div
      style={{
        background: theme.surfaceBg,
        border: theme.surfaceBorder === 'transparent' ? 'none' : `1px solid ${theme.surfaceBorder}`,
        borderRadius: theme.surfaceRadius,
        boxShadow: theme.surfaceShadow === 'none' ? undefined : theme.surfaceShadow,
        padding: theme.cardPadding,
        fontFamily: fontStack(theme.fontFamily),
        fontSize: theme.fontSizeBase,
        color: theme.textColor,
        letterSpacing: theme.letterSpacing,
        backdropFilter: theme.surfaceBg.startsWith('rgba') ? 'blur(12px)' : undefined,
      }}
    >
      <CalendarHeader
        monthName={monthName}
        year={yearStr}
        showMonth={config.showMonthName}
        showYear={config.showYear}
        theme={theme}
      />

      {config.showDayLabels && (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: showWeekNumberCol
                ? `1.2em repeat(7, 1fr)`
                : `repeat(7, 1fr)`,
              gap: theme.cellGap,
              marginBottom: theme.showDayLabelDivider ? 6 : 4,
            }}
          >
            {showWeekNumberCol && <div />}
            {dayLabels.map((label, i) => (
              <div
                key={i}
                style={{
                  color: theme.dayLabelColor,
                  fontSize: theme.fontSizeDayLabel,
                  fontWeight: theme.fontWeightDayLabel,
                  textTransform: theme.dayLabelUpper ? 'uppercase' : 'none',
                  letterSpacing: theme.letterSpacing,
                  textAlign: 'center',
                  lineHeight: 1,
                  padding: '2px 0',
                }}
              >
                {label}
              </div>
            ))}
          </div>
          {theme.showDayLabelDivider && (
            <div style={{ borderTop: `1px solid ${theme.cellBorderColor}`, marginBottom: 6 }} />
          )}
        </>
      )}

      <div style={{ display: 'grid', gap: theme.cellGap }}>
        {weeks.map((week, wi) => (
          <div
            key={wi}
            style={{
              display: 'grid',
              gridTemplateColumns: showWeekNumberCol ? `1.2em repeat(7, 1fr)` : `repeat(7, 1fr)`,
              gap: theme.cellGap,
            }}
          >
            {showWeekNumberCol && (
              <div
                style={{
                  fontSize: theme.fontSizeDayLabel,
                  color: theme.weekNumColor,
                  background: theme.weekNumBg === 'transparent' ? undefined : theme.weekNumBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 500,
                }}
              >
                {week[0]?.weekOfYear ?? ''}
              </div>
            )}
            {week.map((cell, ci) => {
              const iso = toISODate(cell.date)
              const isToday = config.showToday && isSameDay(cell.date, today)
              const marked = markedByDate.get(iso)
              const holidayName = holidays.get(iso)
              return (
                <DayCell
                  key={ci}
                  cell={cell}
                  theme={theme}
                  showAdjacent={config.showAdjacentDays}
                  isToday={isToday && cell.inMonth}
                  marked={marked}
                  isHoliday={!!holidayName && cell.inMonth}
                  holidayName={holidayName}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
