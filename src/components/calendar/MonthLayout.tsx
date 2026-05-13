import { useMemo } from 'react'
import type { CalendarConfig } from '@/lib/types'
import { addMonths, daysBetween, fromISODate } from '@/lib/date-utils'
import { Calendar } from './Calendar'

type Props = {
  config: CalendarConfig
  today: Date
}

export function MonthLayout({ config, today }: Props) {
  const months = useMemo(() => {
    const start = new Date(config.startYear, config.startMonth, 1)
    return Array.from({ length: config.monthCount }, (_, i) => {
      const d = addMonths(start, i)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }, [config.startYear, config.startMonth, config.monthCount])

  const countdown = useMemo(() => {
    if (!config.countdownTo) return null
    const target = fromISODate(config.countdownTo)
    const days = daysBetween(new Date(today), target)
    return { days, target }
  }, [config.countdownTo, today])

  let layoutStyle: React.CSSProperties
  if (config.arrangement === 'row') {
    layoutStyle = { display: 'flex', flexDirection: 'row', gap: config.pageGap, flexWrap: 'wrap', justifyContent: 'center' }
  } else if (config.arrangement === 'column') {
    layoutStyle = { display: 'flex', flexDirection: 'column', gap: config.pageGap, alignItems: 'stretch' }
  } else if (config.arrangement === 'spread') {
    layoutStyle = {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: config.pageGap * 1.5,
      position: 'relative',
    }
  } else {
    layoutStyle = {
      display: 'grid',
      gridTemplateColumns: `repeat(${config.gridColumns}, 1fr)`,
      gap: config.pageGap,
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%' }}>
      <div style={layoutStyle}>
        {months.map((m, i) => (
          <Calendar key={`${m.year}-${m.month}-${i}`} year={m.year} month={m.month} config={config} today={today} />
        ))}
      </div>

      {(countdown || config.pageNote) && (
        <div
          style={{
            color: config.pageNoteColor,
            fontSize: 13,
            fontFamily: 'inherit',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            paddingTop: 4,
          }}
        >
          {countdown && (
            <div style={{ fontWeight: 600 }}>
              {countdown.days > 0
                ? `${countdown.days} day${countdown.days === 1 ? '' : 's'} until ${config.countdownLabel || 'event'}`
                : countdown.days === 0
                ? `Today is ${config.countdownLabel || 'the day'}`
                : `${Math.abs(countdown.days)} day${countdown.days === -1 ? '' : 's'} since ${config.countdownLabel || 'event'}`}
            </div>
          )}
          {config.pageNote && <div style={{ opacity: 0.8 }}>{config.pageNote}</div>}
        </div>
      )}
    </div>
  )
}
