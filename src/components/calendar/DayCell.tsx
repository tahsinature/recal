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
  /** When true, all cells reserve a label slot so heights stay uniform
   *  even when only some cells render a label under the day. */
  reserveLabelSlot?: boolean
  /** Range-only flags — flatten that side's corners to visually join. */
  joinsLeft?: boolean
  joinsRight?: boolean
  /** Range-only: true for the middle cell of this row's segment.
   *  Used to render the title once, roughly centered under the range. */
  isRangeSegmentMiddle?: boolean
}

export function DayCell({
  cell,
  theme,
  showAdjacent,
  isToday,
  marked,
  isHoliday,
  holidayName,
  reserveLabelSlot,
  joinsLeft,
  joinsRight,
  isRangeSegmentMiddle,
}: Props) {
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

  const hoverText = marked
    ? [marked.label, marked.description].filter(Boolean).join(' — ')
    : holidayName

  // Range cells with same-mark neighbors flatten their inner corners so
  // adjacent cells visually merge into one continuous pill.
  const r = theme.cellRadius
  const borderRadius = `${joinsLeft ? 0 : r}px ${joinsRight ? 0 : r}px ${joinsRight ? 0 : r}px ${joinsLeft ? 0 : r}px`

  // Use a box-shadow to "spill" the fill color into the inter-cell gap on
  // joined edges. This keeps each cell inside its own grid column (no
  // overflow at the calendar's edge) but visually closes the gap.
  const shadows: string[] = []
  if (joinsLeft && theme.cellGap > 0) shadows.push(`-${theme.cellGap}px 0 0 0 ${bg}`)
  if (joinsRight && theme.cellGap > 0) shadows.push(`${theme.cellGap}px 0 0 0 ${bg}`)
  const boxShadow = shadows.length ? shadows.join(', ') : undefined

  return (
    <div
      title={hoverText || undefined}
      style={{
        aspectRatio: `1 / ${theme.cellAspect}`,
        background: bg,
        color: appliedColor,
        borderRadius,
        boxShadow,
        border: theme.showCellBorders ? `1px solid ${theme.cellBorderColor}` : 'none',
        padding: `${theme.cellPaddingY}px 2px`,
        fontWeight: theme.fontWeightDay,
        opacity: visible ? 1 : 0,
        position: 'relative',
        ...styles,
      }}
      className="flex flex-col items-center justify-center leading-none transition-colors"
    >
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
      {reserveLabelSlot && (() => {
        // For ranges, only the middle cell of each row-segment shows the label
        // so it reads as one centered note instead of repeating on every day.
        // Single + multi marks show on each cell.
        const showLabel =
          marked?.label &&
          marked.showLabelUnderDay &&
          (marked.kind !== 'range' || isRangeSegmentMiddle)
        return showLabel ? (
          <span style={{ fontSize: '0.55em', opacity: 0.8, marginTop: 1, lineHeight: 1 }}>{marked!.label}</span>
        ) : (
          // Invisible placeholder so cell heights match labeled cells.
          <span aria-hidden style={{ fontSize: '0.55em', marginTop: 1, lineHeight: 1, visibility: 'hidden' }}>&nbsp;</span>
        )
      })()}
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
