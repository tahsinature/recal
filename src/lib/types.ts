export type DayLabelStyle = 'narrow' | 'short' | 'long'
export type MonthNameStyle = 'long' | 'short' | 'narrow' | 'numeric'
export type Arrangement = 'row' | 'column' | 'grid' | 'spread'
export type HeaderAlign = 'left' | 'center' | 'right'
export type HeaderStyle = 'classic' | 'large' | 'minimal' | 'badge' | 'split'
export type WeekendStyle = 'normal' | 'colored' | 'muted'
export type WeekStart = 0 | 1 | 6 // Sun, Mon, Sat

export type PageSize = 'auto' | 'a4' | 'letter' | 'square' | 'instagram' | 'story' | 'wide'
export type ExportFormat = 'png' | 'svg' | 'pdf' | 'html'

export type FooterStyle = 'chip' | 'inline' | 'underline' | 'card' | 'plain'
export type FooterAlign = 'left' | 'center' | 'right'
export type FooterDensity = 'tight' | 'normal' | 'loose'
export type FooterDateFormat = 'long' | 'short' | 'iso' | 'numeric'

export type FooterSettings = {
  style: FooterStyle
  align: FooterAlign
  density: FooterDensity
  dateFormat: FooterDateFormat
  showEmoji: boolean
  showTitle: boolean
  showDescription: boolean
  showDate: boolean
  /** Separator glyph used between fields in non-chip styles. */
  separator: string
  fontSize: number
}

export type Theme = {
  id: string
  name: string
  // Calendar surface
  surfaceBg: string
  surfaceBorder: string
  surfaceRadius: number
  surfaceShadow: string
  cardPadding: number
  // Typography
  fontFamily: string
  fontSizeHeader: number
  fontWeightHeader: number
  fontSizeBase: number
  fontWeightDay: number
  fontSizeDayLabel: number
  fontWeightDayLabel: number
  letterSpacing: number
  // Header
  headerColor: string
  yearColor: string
  headerAlign: HeaderAlign
  headerStyle: HeaderStyle
  headerAccentBar: boolean
  // Day labels
  dayLabelColor: string
  dayLabelUpper: boolean
  showDayLabelDivider: boolean
  // Day cells
  textColor: string
  textColorMuted: string
  weekendColor: string
  weekendStyle: WeekendStyle
  cellGap: number
  cellRadius: number
  cellPaddingY: number
  cellAspect: number // height = width * aspect (1 = square)
  showCellBorders: boolean
  cellBorderColor: string
  // Today
  todayBg: string
  todayColor: string
  todayStyle: 'fill' | 'outline' | 'underline' | 'dot'
  // Marked dates
  markedBg: string
  markedColor: string
  // Week numbers
  weekNumColor: string
  weekNumBg: string
}

type MarkedBase = {
  id: string
  symbol?: string // emoji or short text
  label?: string // short title for this date
  description?: string // longer description, used in the footer
  color?: string // optional override fill
  strike?: boolean
  /** If true, render the title (label) as small text below the day number. */
  showLabelUnderDay?: boolean
  /** If true, this mark is also rendered as a static line in the page footer. */
  showInFooter?: boolean
}

/**
 * A marked date can be a single day, a contiguous range, or a multi-day
 * pick of arbitrary dates. They share the same label/emoji/color/etc.
 */
export type MarkedDate =
  | (MarkedBase & { kind: 'single'; date: string })
  | (MarkedBase & { kind: 'range'; start: string; end: string })
  | (MarkedBase & { kind: 'multi'; dates: string[] })

/** Loose partial used for in-place updates that may touch any variant's fields
 *  (e.g. switching kind, editing one endpoint of a range, etc.). */
export type MarkedDatePatch = Partial<MarkedBase> & {
  kind?: MarkedDate['kind']
  date?: string
  start?: string
  end?: string
  dates?: string[]
}

export type MonthRef = { year: number; month: number /* 0-indexed */ }

export type CalendarConfig = {
  // Months — explicit list. Order is the render order.
  months: MonthRef[]
  arrangement: Arrangement
  gridColumns: number

  // Locale
  locale: string
  weekStart: WeekStart

  // Display
  showToday: boolean
  showMonthName: boolean
  showYear: boolean
  showDayLabels: boolean
  showWeekNumbers: boolean
  showAdjacentDays: boolean
  monthNameStyle: MonthNameStyle
  dayLabelStyle: DayLabelStyle

  // Marking
  markedDates: MarkedDate[]
  showHolidays: boolean
  holidayCountry: string | null

  // Page
  pageBackground: string
  pageBackgroundTransparent: boolean
  pageSize: PageSize
  pagePadding: number
  pageGap: number
  pageNote: string // optional caption under the calendars
  pageNoteColor: string
  pageBackgroundImage: string | null // data URL
  pageBackgroundImageOpacity: number

  // Footer / notes styling
  footerSettings: FooterSettings

  // Theme
  themeId: string
  theme: Theme
}

export type SavedPreset = {
  id: string
  name: string
  createdAt: number
  config: CalendarConfig
}
