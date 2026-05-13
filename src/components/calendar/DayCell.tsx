import type { MarkedDate, Theme } from '@/lib/types'
import type { CalendarCell } from '@/lib/date-utils'
import { cn } from '@/lib/utils'

type Props = {
  cell: CalendarCell
  theme: Theme
  showAdjacent: boolean
  isToday: boolean
  marked?: MarkedDate
  isHoliday: boolean
  holidayName?: string
}

export function DayCell({ cell, theme, showAdjacent, isToday, marked, isHoliday, holidayName }: Props) {
  const visible = cell.inMonth || showAdjacent
  if (!cell.inMonth && !showAdjacent) {
    return <div style={{ aspectRatio: `1 / ${theme.cellAspect}` }} />
  }

  const isMuted = !cell.inMonth
  const isWeekendColored = cell.isWeekend && theme.weekendStyle === 'colored'
  const isWeekendMuted = cell.isWeekend && theme.weekendStyle === 'muted'

  let textColor = theme.textColor
  if (isMuted) textColor = theme.textColorMuted
  else if (isWeekendColored) textColor = theme.weekendColor
  else if (isWeekendMuted) textColor = theme.textColorMuted

  let bg: string = 'transparent'
  let appliedColor = textColor
  const styles: React.CSSProperties = {}

  if (marked) {
    bg = marked.color ?? theme.markedBg
    appliedColor = theme.markedColor
  }
  if (isToday) {
    if (theme.todayStyle === 'fill') {
      bg = theme.todayBg
      appliedColor = theme.todayColor
    } else if (theme.todayStyle === 'outline') {
      styles.outline = `1.5px solid ${theme.todayBg === 'transparent' ? theme.headerColor : theme.todayBg}`
      styles.outlineOffset = '-2px'
      appliedColor = theme.todayColor === '#ffffff' ? theme.headerColor : theme.todayColor
    } else if (theme.todayStyle === 'underline') {
      appliedColor = theme.todayColor === '#ffffff' || theme.todayColor === '#fff' ? theme.headerColor : theme.todayColor
    } else if (theme.todayStyle === 'dot') {
      appliedColor = theme.todayColor === '#ffffff' || theme.todayColor === '#fff' ? theme.headerColor : theme.todayColor
    }
  }

  if (isHoliday && !marked && !isToday) {
    appliedColor = theme.weekendColor
  }

  return (
    <div
      title={holidayName ?? marked?.label}
      style={{
        aspectRatio: `1 / ${theme.cellAspect}`,
        background: bg,
        color: appliedColor,
        borderRadius: theme.cellRadius,
        border: theme.showCellBorders ? `1px solid ${theme.cellBorderColor}` : 'none',
        padding: `${theme.cellPaddingY}px 2px`,
        fontWeight: theme.fontWeightDay,
        opacity: visible ? 1 : 0,
        position: 'relative',
        ...styles,
      }}
      className="flex flex-col items-center justify-center leading-none transition-colors"
    >
      {marked?.symbol && (
        <span style={{ fontSize: '0.6em', position: 'absolute', top: 2, right: 4, lineHeight: 1 }}>{marked.symbol}</span>
      )}
      <span
        className={cn(marked?.strike && 'line-through')}
        style={
          isToday && theme.todayStyle === 'underline'
            ? { borderBottom: `2px solid ${theme.todayColor === '#ffffff' || theme.todayColor === '#fff' ? theme.headerColor : theme.todayColor}`, paddingBottom: 1 }
            : undefined
        }
      >
        {cell.day}
      </span>
      {isToday && theme.todayStyle === 'dot' && (
        <span
          style={{
            position: 'absolute',
            bottom: 3,
            width: 4,
            height: 4,
            borderRadius: 999,
            background: theme.todayBg === 'transparent' ? theme.headerColor : theme.todayBg,
          }}
        />
      )}
      {marked?.label && !marked.symbol && (
        <span style={{ fontSize: '0.55em', opacity: 0.8, marginTop: 1, lineHeight: 1 }}>{marked.label}</span>
      )}
      {isHoliday && !marked && (
        <span
          style={{
            position: 'absolute',
            bottom: 3,
            width: 3,
            height: 3,
            borderRadius: 999,
            background: theme.weekendColor,
          }}
        />
      )}
    </div>
  )
}
