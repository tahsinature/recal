import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import type { CalendarConfig, MarkedDate, Theme } from '@/lib/types'
import { getTheme, THEMES } from '@/lib/themes'

const STORAGE_KEY = 'recal:config'
const MAX_HISTORY = 50

const today = new Date()

export const defaultConfig: CalendarConfig = {
  startYear: today.getFullYear(),
  startMonth: today.getMonth(),
  monthCount: 1,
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
  countdownTo: null,
  countdownLabel: '',

  pageBackground: '#f7f6f3',
  pageBackgroundTransparent: false,
  pageSize: 'auto',
  pagePadding: 40,
  pageGap: 24,
  pageNote: '',
  pageNoteColor: '#737373',
  pageBackgroundImage: null,
  pageBackgroundImageOpacity: 0.2,

  themeId: 'minimal',
  theme: THEMES[0],
}

export type Action =
  | { type: 'patch'; patch: Partial<CalendarConfig> }
  | { type: 'patch-theme'; patch: Partial<Theme> }
  | { type: 'set-theme'; id: string }
  | { type: 'add-mark'; mark: MarkedDate }
  | { type: 'update-mark'; id: string; patch: Partial<MarkedDate> }
  | { type: 'remove-mark'; id: string }
  | { type: 'clear-marks' }
  | { type: 'reset' }
  | { type: 'load'; config: CalendarConfig }

function reducer(state: CalendarConfig, action: Action): CalendarConfig {
  switch (action.type) {
    case 'patch':
      return { ...state, ...action.patch }
    case 'patch-theme':
      return { ...state, theme: { ...state.theme, ...action.patch } }
    case 'set-theme': {
      const t = getTheme(action.id)
      return { ...state, themeId: t.id, theme: t }
    }
    case 'add-mark':
      return { ...state, markedDates: [...state.markedDates, action.mark] }
    case 'update-mark':
      return {
        ...state,
        markedDates: state.markedDates.map((m) =>
          m.id === action.id ? { ...m, ...action.patch } : m
        ),
      }
    case 'remove-mark':
      return { ...state, markedDates: state.markedDates.filter((m) => m.id !== action.id) }
    case 'clear-marks':
      return { ...state, markedDates: [] }
    case 'reset':
      return defaultConfig
    case 'load':
      return action.config
    default:
      return state
  }
}

function mergeConfig(base: CalendarConfig, partial: Partial<CalendarConfig>): CalendarConfig {
  return {
    ...base,
    ...partial,
    theme: partial.theme ? { ...base.theme, ...partial.theme } : base.theme,
  }
}

function loadInitialConfig(): CalendarConfig {
  if (typeof window === 'undefined') return defaultConfig
  const hash = window.location.hash.slice(1)
  if (hash.startsWith('c=')) {
    try {
      const json = decodeURIComponent(atob(hash.slice(2)))
      const parsed = JSON.parse(json)
      return mergeConfig(defaultConfig, parsed)
    } catch {
      // ignore
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return mergeConfig(defaultConfig, JSON.parse(raw))
  } catch {
    // ignore
  }
  return defaultConfig
}

export function useCalendarStore() {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialConfig)

  // History stacks live in state so canUndo / canRedo are correct between renders.
  // Counts are derived directly from state so we never read refs during render.
  const [past, setPast] = useState<CalendarConfig[]>([])
  const [future, setFuture] = useState<CalendarConfig[]>([])
  const skipHistory = useRef(false)
  const prevState = useRef(state)

  useEffect(() => {
    if (prevState.current !== state) {
      if (!skipHistory.current) {
        setPast((prev) => {
          const next = [...prev, prevState.current]
          if (next.length > MAX_HISTORY) next.shift()
          return next
        })
        setFuture([])
      }
      skipHistory.current = false
      prevState.current = state
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore
    }
  }, [state])

  const undo = useCallback(() => {
    setPast((prev) => {
      if (prev.length === 0) return prev
      const last = prev[prev.length - 1]
      setFuture((f) => [...f, prevState.current])
      skipHistory.current = true
      dispatch({ type: 'load', config: last })
      return prev.slice(0, -1)
    })
  }, [])

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f
      const next = f[f.length - 1]
      setPast((p) => [...p, prevState.current])
      skipHistory.current = true
      dispatch({ type: 'load', config: next })
      return f.slice(0, -1)
    })
  }, [])

  return {
    config: state,
    dispatch,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  }
}
