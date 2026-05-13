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
import { expandMarkDates } from '@/lib/marks'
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

  // For each ISO date, the mark that applies (if any). A mark with kind=range
  // or kind=multi registers itself on every date it covers.
  const markedByDate = useMemo(() => {
    const map = new Map<string, MarkedDate>()
    for (const m of config.markedDates) {
      for (const iso of expandMarkDates(m)) {
        // First-write wins if two marks overlap.
        if (!map.has(iso)) map.set(iso, m)
      }
    }
    return map
  }, [config.markedDates])

  // If ANY mark in the config opts into "Show title under date", every
  // cell in every rendered month reserves the same label slot — so months
  // without any labeled marks still read at the same scale as months that do.
  const reserveLabelSlot = useMemo(
    () => config.markedDates.some((m) => m.showLabelUnderDay && m.label),
    [config.markedDates]
  )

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

              // Only ranges visually "connect" cells. Multi and single keep
              // their own pill shape.
              let joinsLeft = false
              let joinsRight = false
              let isRangeSegmentMiddle = false
              if (marked && marked.kind === 'range') {
                const left = ci > 0 ? markedByDate.get(toISODate(week[ci - 1].date)) : undefined
                const right = ci < week.length - 1 ? markedByDate.get(toISODate(week[ci + 1].date)) : undefined
                joinsLeft = left?.id === marked.id
                joinsRight = right?.id === marked.id

                // Find the bounds of this row's contiguous segment of the
                // same range, so the label can sit in the middle cell.
                let segStart = ci
                while (segStart > 0 && markedByDate.get(toISODate(week[segStart - 1].date))?.id === marked.id) {
                  segStart--
                }
                let segEnd = ci
                while (segEnd < week.length - 1 && markedByDate.get(toISODate(week[segEnd + 1].date))?.id === marked.id) {
                  segEnd++
                }
                const midCi = Math.floor((segStart + segEnd) / 2)
                isRangeSegmentMiddle = ci === midCi
              }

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
                  reserveLabelSlot={reserveLabelSlot}
                  joinsLeft={joinsLeft}
                  joinsRight={joinsRight}
                  isRangeSegmentMiddle={isRangeSegmentMiddle}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
