import { useMemo } from 'react'
import type { CalendarConfig, FooterSettings, MarkedDate } from '@/lib/types'
import { firstMarkDate } from '@/lib/marks'
import { fromISODate } from '@/lib/date-utils'
import { Calendar } from './Calendar'

type Props = {
  config: CalendarConfig
  today: Date
}

export function MonthLayout({ config, today }: Props) {
  const months = config.months
  const fs = config.footerSettings

  const footerMarks = useMemo(
    () =>
      config.markedDates
        .filter((m) => m.showInFooter)
        .sort((a, b) => firstMarkDate(a).localeCompare(firstMarkDate(b))),
    [config.markedDates]
  )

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

  const entryGap = fs.density === 'tight' ? 2 : fs.density === 'loose' ? 8 : 4
  const entryAlign =
    fs.align === 'left' ? 'flex-start' : fs.align === 'right' ? 'flex-end' : 'center'
  const textAlign = fs.align

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%' }}>
      <div style={layoutStyle}>
        {months.map((m, i) => (
          <Calendar key={`${m.year}-${m.month}-${i}`} year={m.year} month={m.month} config={config} today={today} />
        ))}
      </div>

      {(footerMarks.length > 0 || config.pageNote) && (
        <div
          style={{
            color: config.pageNoteColor,
            fontSize: fs.fontSize,
            fontFamily: 'inherit',
            textAlign,
            display: 'flex',
            flexDirection: 'column',
            alignItems: entryAlign,
            gap: entryGap,
            paddingTop: 4,
          }}
        >
          {footerMarks.map((m) => (
            <FooterEntry key={m.id} mark={m} config={config} fs={fs} />
          ))}
          {config.pageNote && <div style={{ opacity: 0.8 }}>{config.pageNote}</div>}
        </div>
      )}
    </div>
  )
}

function FooterEntry({ mark, config, fs }: { mark: MarkedDate; config: CalendarConfig; fs: FooterSettings }) {
  const chipBg = mark.color ?? config.theme.markedBg
  const chipColor = config.theme.markedColor
  const showEmoji = fs.showEmoji && !!mark.symbol
  const showTitle = fs.showTitle && !!mark.label
  const showDesc = fs.showDescription && !!mark.description
  const showDate = fs.showDate
  const date = showDate ? formatDate(mark, fs, config.locale) : null
  const hasHead = showEmoji || showTitle

  if (fs.style === 'chip') {
    return (
      <div style={inlineRow(fs)}>
        {hasHead && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '1px 8px',
              borderRadius: 999,
              background: chipBg,
              color: chipColor,
              fontWeight: 600,
              lineHeight: 1.4,
            }}
          >
            {showEmoji && <span>{mark.symbol}</span>}
            {showTitle && <span>{mark.label}</span>}
          </span>
        )}
        {showDesc && (
          <>
            {hasHead && <span style={{ opacity: 0.4 }}>—</span>}
            <span style={{ opacity: 0.75 }}>{mark.description}</span>
          </>
        )}
        {showDate && (hasHead || showDesc) && <span style={{ opacity: 0.4 }}>{fs.separator}</span>}
        {showDate && <span style={{ opacity: 0.8 }}>{date}</span>}
      </div>
    )
  }

  if (fs.style === 'inline') {
    return (
      <div style={inlineRow(fs)}>
        {hasHead && (
          <span style={{ color: chipBg, fontWeight: 600 }}>
            {showEmoji && <span>{mark.symbol} </span>}
            {showTitle && <span>{mark.label}</span>}
          </span>
        )}
        {showDesc && (
          <>
            {hasHead && <span style={{ opacity: 0.4 }}>—</span>}
            <span style={{ opacity: 0.75 }}>{mark.description}</span>
          </>
        )}
        {showDate && (hasHead || showDesc) && <span style={{ opacity: 0.4 }}>{fs.separator}</span>}
        {showDate && <span style={{ opacity: 0.8 }}>{date}</span>}
      </div>
    )
  }

  if (fs.style === 'underline') {
    return (
      <div style={inlineRow(fs)}>
        {hasHead && (
          <span
            style={{
              fontWeight: 600,
              borderBottom: `2px solid ${chipBg}`,
              paddingBottom: 1,
            }}
          >
            {showEmoji && <span>{mark.symbol} </span>}
            {showTitle && <span>{mark.label}</span>}
          </span>
        )}
        {showDesc && (
          <>
            {hasHead && <span style={{ opacity: 0.4 }}>—</span>}
            <span style={{ opacity: 0.75 }}>{mark.description}</span>
          </>
        )}
        {showDate && (hasHead || showDesc) && <span style={{ opacity: 0.4 }}>{fs.separator}</span>}
        {showDate && <span style={{ opacity: 0.8 }}>{date}</span>}
      </div>
    )
  }

  if (fs.style === 'card') {
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 10px',
          borderRadius: 8,
          background: `color-mix(in oklch, ${chipBg} 25%, transparent)`,
          border: `1px solid color-mix(in oklch, ${chipBg} 60%, transparent)`,
        }}
      >
        {showEmoji && <span>{mark.symbol}</span>}
        {showTitle && <span style={{ fontWeight: 600 }}>{mark.label}</span>}
        {showDesc && (
          <>
            {(showEmoji || showTitle) && <span style={{ opacity: 0.4 }}>—</span>}
            <span style={{ opacity: 0.8 }}>{mark.description}</span>
          </>
        )}
        {showDate && (
          <>
            {(showEmoji || showTitle || showDesc) && <span style={{ opacity: 0.4 }}>{fs.separator}</span>}
            <span style={{ opacity: 0.8 }}>{date}</span>
          </>
        )}
      </div>
    )
  }

  // 'plain' — no colors, no chip, just text separated by the chosen glyph.
  const parts = [
    showEmoji && mark.symbol,
    showTitle && mark.label,
    showDesc && mark.description,
    showDate && date,
  ].filter(Boolean)
  return (
    <div style={{ ...inlineRow(fs), opacity: 0.85 }}>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && <span style={{ opacity: 0.4, marginLeft: 4 }}>{fs.separator}</span>}
        </span>
      ))}
    </div>
  )
}

function inlineRow(fs: FooterSettings): React.CSSProperties {
  const gap = fs.density === 'tight' ? 4 : fs.density === 'loose' ? 8 : 6
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap,
    flexWrap: 'wrap',
  }
}

function formatDate(mark: MarkedDate, fs: FooterSettings, locale: string): string {
  // Long format defers to formatMarkDates for nice "May 27 – 29, 2026" output.
  // Other formats render the start/single date in the requested form.
  if (fs.dateFormat === 'long') {
    // Inline copy of formatMarkDates' "long" behavior so we can keep this
    // function self-contained for non-long formats below.
    return formatLongRange(mark, locale)
  }
  const start =
    mark.kind === 'single' ? mark.date : mark.kind === 'range' ? mark.start : [...mark.dates].sort()[0]
  if (!start) return ''
  const d = fromISODate(start)
  if (fs.dateFormat === 'short') {
    return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(d)
  }
  if (fs.dateFormat === 'numeric') {
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
  }
  // iso
  return start
}

function formatLongRange(mark: MarkedDate, locale: string): string {
  // Re-implemented here so this function doesn't need the formatMarkDates
  // import path (avoids a circular hop). Same behavior as lib/marks's long fmt.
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
  if (!dates.length) return ''
  if (dates.length <= 4) return dates.map((d) => fmt(d, { month: 'short', day: 'numeric' })).join(', ')
  return dates.slice(0, 3).map((d) => fmt(d, { month: 'short', day: 'numeric' })).join(', ') + ` + ${dates.length - 3} more`
}
