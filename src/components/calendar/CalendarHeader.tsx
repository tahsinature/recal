import type { Theme } from '@/lib/types'

type Props = {
  monthName: string
  year: string
  showMonth: boolean
  showYear: boolean
  theme: Theme
}

export function CalendarHeader({ monthName, year, showMonth, showYear, theme }: Props) {
  if (!showMonth && !showYear) return null

  const align =
    theme.headerAlign === 'left'
      ? 'flex-start'
      : theme.headerAlign === 'right'
      ? 'flex-end'
      : 'center'

  const monthStyle: React.CSSProperties = {
    fontSize: theme.fontSizeHeader,
    fontWeight: theme.fontWeightHeader,
    color: theme.headerColor,
    fontFamily: theme.fontFamily,
    letterSpacing: theme.letterSpacing,
    lineHeight: 1.1,
  }
  const yearStyle: React.CSSProperties = {
    fontSize: theme.fontSizeHeader * 0.6,
    fontWeight: theme.fontWeightHeader,
    color: theme.yearColor,
    letterSpacing: theme.letterSpacing,
    lineHeight: 1.1,
  }

  let content: React.ReactNode

  if (theme.headerStyle === 'large') {
    content = (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: align, gap: 2 }}>
        {showMonth && <div style={monthStyle}>{monthName}</div>}
        {showYear && <div style={yearStyle}>{year}</div>}
      </div>
    )
  } else if (theme.headerStyle === 'minimal') {
    content = (
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, justifyContent: align }}>
        {showMonth && (
          <span style={{ ...monthStyle, textTransform: 'uppercase', fontSize: theme.fontSizeHeader * 0.85 }}>{monthName}</span>
        )}
        {showYear && <span style={yearStyle}>{year}</span>}
      </div>
    )
  } else if (theme.headerStyle === 'badge') {
    content = (
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '6px 14px',
          background: theme.headerColor,
          color: theme.surfaceBg,
          borderRadius: 999,
          gap: 0,
          alignSelf: align as 'flex-start' | 'flex-end' | 'center',
        }}
      >
        {showMonth && (
          <span style={{ ...monthStyle, color: theme.surfaceBg, fontSize: theme.fontSizeHeader * 0.9 }}>{monthName}</span>
        )}
        {showYear && <span style={{ ...yearStyle, color: theme.surfaceBg, opacity: 0.7 }}>{year}</span>}
      </div>
    )
  } else if (theme.headerStyle === 'split') {
    content = (
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
        {showMonth && <span style={monthStyle}>{monthName}</span>}
        {showYear && <span style={yearStyle}>{year}</span>}
      </div>
    )
  } else {
    // classic
    content = (
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, justifyContent: align }}>
        {showMonth && <span style={monthStyle}>{monthName}</span>}
        {showYear && <span style={yearStyle}>{year}</span>}
      </div>
    )
  }

  return (
    <div style={{ marginBottom: 12 }}>
      {content}
      {theme.headerAccentBar && (
        <div
          style={{
            marginTop: 8,
            height: 2,
            width: theme.headerStyle === 'badge' ? '100%' : 32,
            background: theme.yearColor,
            alignSelf: align as 'flex-start' | 'flex-end' | 'center',
            marginLeft: theme.headerAlign === 'right' ? 'auto' : theme.headerAlign === 'center' ? 'auto' : 0,
            marginRight: theme.headerAlign === 'center' ? 'auto' : theme.headerAlign === 'right' ? 0 : 'auto',
          }}
        />
      )}
    </div>
  )
}
