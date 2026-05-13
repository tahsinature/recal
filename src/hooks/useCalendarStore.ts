import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { temporal } from 'zundo'
import type { CalendarConfig, MarkedDate, MarkedDatePatch, MonthRef, Theme } from '@/lib/types'
import { toISODate } from '@/lib/date-utils'
import { getTheme, THEMES } from '@/lib/themes'

const STORAGE_KEY = 'recal:config'

const today = new Date()

export const defaultConfig: CalendarConfig = {
  months: [{ year: today.getFullYear(), month: today.getMonth() }],
  arrangement: 'row',
  gridColumns: 3,

  locale: 'en-US',
  weekStart: 0,

  showToday: true,
  showMonthName: true,
  showYear: true,
  showDayLabels: true,
  showWeekNumbers: false,
  showAdjacentDays: false,
  monthNameStyle: 'long',
  dayLabelStyle: 'narrow',

  markedDates: [],
  showHolidays: false,
  holidayCountry: null,

  pageBackground: '#f7f6f3',
  pageBackgroundTransparent: false,
  pageSize: 'auto',
  pagePadding: 40,
  pageGap: 24,
  pageNote: '',
  pageNoteColor: '#737373',
  pageBackgroundImage: null,
  pageBackgroundImageOpacity: 0.2,

  footerSettings: {
    style: 'chip',
    align: 'center',
    density: 'normal',
    dateFormat: 'long',
    showEmoji: true,
    showTitle: true,
    showDescription: true,
    showDate: true,
    separator: '·',
    fontSize: 12,
  },

  themeId: 'minimal',
  theme: THEMES[0],
}

type LegacyRangeFields = { startYear?: number; startMonth?: number; monthCount?: number }

/** Merge a (possibly partial / older-version) config with defaults so the
 *  store stays robust to shape drift over time. Includes migration from the
 *  old startYear/startMonth/monthCount triple to the new `months` array. */
export function mergeConfig(base: CalendarConfig, partial: Partial<CalendarConfig> & LegacyRangeFields): CalendarConfig {
  const merged: CalendarConfig = {
    ...base,
    ...partial,
    theme: partial.theme ? { ...base.theme, ...partial.theme } : base.theme,
    months: partial.months ?? base.months,
    footerSettings: partial.footerSettings
      ? { ...base.footerSettings, ...partial.footerSettings }
      : base.footerSettings,
  }

  // Migrate: if no months[] but we have legacy fields, expand them.
  if (!partial.months && (partial.startYear !== undefined || partial.startMonth !== undefined || partial.monthCount !== undefined)) {
    const startYear = partial.startYear ?? today.getFullYear()
    const startMonth = partial.startMonth ?? today.getMonth()
    const count = Math.max(1, Math.min(12, partial.monthCount ?? 1))
    const months: MonthRef[] = []
    let m = startMonth, y = startYear
    for (let i = 0; i < count; i++) {
      months.push({ year: y, month: m })
      m++; if (m > 11) { m = 0; y++ }
    }
    merged.months = months
  }

  // Safety: never end up with zero months in the store.
  if (!merged.months || merged.months.length === 0) {
    merged.months = [{ year: today.getFullYear(), month: today.getMonth() }]
  }

  // Migrate legacy marks (no `kind`, just a `date` string) to single-kind.
  if (Array.isArray(merged.markedDates)) {
    merged.markedDates = merged.markedDates.map(migrateMark)
  }

  return merged
}

/** Normalize a possibly-legacy mark object into the discriminated union shape. */
function migrateMark(m: unknown): MarkedDate {
  const fallbackDate = toISODate(today)
  if (!m || typeof m !== 'object') {
    return { id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, kind: 'single', date: fallbackDate }
  }
  const mark = m as Record<string, unknown>
  // Already migrated
  if (mark.kind === 'single' || mark.kind === 'range' || mark.kind === 'multi') {
    return mark as unknown as MarkedDate
  }
  // Legacy single-date mark: { id, date, ...rest }
  const date = typeof mark.date === 'string' ? mark.date : fallbackDate
  return {
    ...(mark as object),
    id: (mark.id as string) ?? `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'single',
    date,
  } as MarkedDate
}

function configFromHash(): CalendarConfig | null {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash.slice(1)
  if (!hash.startsWith('c=')) return null
  try {
    const json = decodeURIComponent(atob(hash.slice(2)))
    return mergeConfig(defaultConfig, JSON.parse(json))
  } catch {
    return null
  }
}

type Actions = {
  patch: (patch: Partial<CalendarConfig>) => void
  patchTheme: (patch: Partial<Theme>) => void
  setTheme: (id: string) => void
  addMark: (mark: MarkedDate) => void
  updateMark: (id: string, patch: MarkedDatePatch) => void
  removeMark: (id: string) => void
  clearMarks: () => void
  // Months
  setMonths: (months: MonthRef[]) => void
  addMonth: (ref: MonthRef) => void
  removeMonth: (index: number) => void
  moveMonth: (from: number, to: number) => void
  reset: () => void
  load: (config: CalendarConfig) => void
}

export type CalendarState = { config: CalendarConfig } & Actions

export const useCalendarStore = create<CalendarState>()(
  persist(
    temporal(
      (set) => ({
        config: configFromHash() ?? defaultConfig,

        patch: (patch) => set((s) => ({ config: { ...s.config, ...patch } })),

        patchTheme: (patch) =>
          set((s) => ({ config: { ...s.config, theme: { ...s.config.theme, ...patch } } })),

        setTheme: (id) => {
          const t = getTheme(id)
          set(() => ({ config: { ...useCalendarStore.getState().config, themeId: t.id, theme: t } }))
        },

        addMark: (mark) =>
          set((s) => ({ config: { ...s.config, markedDates: [...s.config.markedDates, mark] } })),

        updateMark: (id, patch) =>
          set((s) => ({
            config: {
              ...s.config,
              markedDates: s.config.markedDates.map((m) =>
                m.id === id ? (({ ...m, ...patch } as unknown) as MarkedDate) : m
              ),
            },
          })),

        removeMark: (id) =>
          set((s) => ({
            config: { ...s.config, markedDates: s.config.markedDates.filter((m) => m.id !== id) },
          })),

        clearMarks: () => set((s) => ({ config: { ...s.config, markedDates: [] } })),

        setMonths: (months) =>
          set((s) => ({
            config: { ...s.config, months: months.length ? months : s.config.months },
          })),

        addMonth: (ref) =>
          set((s) => {
            const exists = s.config.months.some((m) => m.year === ref.year && m.month === ref.month)
            if (exists) return s
            return { config: { ...s.config, months: [...s.config.months, ref] } }
          }),

        removeMonth: (index) =>
          set((s) => {
            if (s.config.months.length <= 1) return s // keep at least one
            return {
              config: { ...s.config, months: s.config.months.filter((_, i) => i !== index) },
            }
          }),

        moveMonth: (from, to) =>
          set((s) => {
            const arr = [...s.config.months]
            if (from < 0 || from >= arr.length || to < 0 || to >= arr.length) return s
            const [item] = arr.splice(from, 1)
            arr.splice(to, 0, item)
            return { config: { ...s.config, months: arr } }
          }),

        reset: () => set({ config: defaultConfig }),

        load: (config) => set({ config: mergeConfig(defaultConfig, config) }),
      }),
      {
        // History config — limit how much we keep, exclude actions themselves from diffs.
        limit: 50,
        partialize: (state) => ({ config: state.config }),
        equality: (a, b) => a.config === b.config,
      }
    ),
    {
      name: STORAGE_KEY,
      // Only persist the config slice — actions don't need (and can't be) persisted.
      partialize: (state) => ({ config: state.config }),
      merge: (persisted, current) => {
        // If a shareable URL hash exists, it wins over persisted state.
        const fromHash = configFromHash()
        if (fromHash) return { ...current, config: fromHash }
        const p = persisted as { config?: Partial<CalendarConfig> } | undefined
        if (p?.config) return { ...current, config: mergeConfig(defaultConfig, p.config) }
        return current
      },
    }
  )
)

/* ------------------------------------------------------------------ *
 *  Stable selectors — components can do:
 *    const config = useCalendarConfig()
 *    const patch  = useCalendarStore(s => s.patch)
 *  Selectors are referentially stable across renders.
 * ------------------------------------------------------------------ */
export const useCalendarConfig = () => useCalendarStore((s) => s.config)
