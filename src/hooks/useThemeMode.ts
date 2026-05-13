import { useCallback } from 'react'
import { useDarkMode } from './useDarkMode'

const STORAGE_KEY = 'recal:theme'

/**
 * Read and write the UI theme mode (light/dark).
 * - `dark` is reactive (observes the html.dark class)
 * - `setDark` and `toggle` persist to localStorage so the choice survives refresh
 *
 * The class itself is also applied synchronously on first load by a tiny
 * inline script in index.html, to avoid a flash of wrong theme.
 */
export function useThemeMode() {
  const dark = useDarkMode()

  const setDark = useCallback((next: boolean) => {
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light')
    } catch {
      // ignore — private mode etc.
    }
  }, [])

  const toggle = useCallback(() => {
    setDark(!document.documentElement.classList.contains('dark'))
  }, [setDark])

  return { dark, setDark, toggle }
}
