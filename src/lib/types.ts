export type DayLabelStyle = 'narrow' | 'short' | 'long'
export type MonthNameStyle = 'long' | 'short' | 'narrow' | 'numeric'
export type Arrangement = 'row' | 'column' | 'grid' | 'spread'
export type HeaderAlign = 'left' | 'center' | 'right'
export type HeaderStyle = 'classic' | 'large' | 'minimal' | 'badge' | 'split'
export type WeekendStyle = 'normal' | 'colored' | 'muted'
export type WeekStart = 0 | 1 | 6 // Sun, Mon, Sat

export type PageSize = 'auto' | 'a4' | 'letter' | 'square' | 'instagram' | 'story' | 'wide'
export type ExportFormat = 'png' | 'svg' | 'pdf' | 'html'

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

export type MarkedDate = {
  id: string
  date: string // ISO YYYY-MM-DD
  symbol?: string // emoji or short text
  label?: string // small caption below the day number
  color?: string // optional override fill
  strike?: boolean
}

export type CalendarConfig = {
  // Range
  startYear: number
  startMonth: number // 0-indexed
  monthCount: number // 1..12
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
  countdownTo: string | null // ISO date
  countdownLabel: string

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
