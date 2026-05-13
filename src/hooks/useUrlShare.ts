import { useCallback } from 'react'
import type { CalendarConfig } from '@/lib/types'

export function useUrlShare(config: CalendarConfig) {
  const buildUrl = useCallback(() => {
    const json = JSON.stringify(config)
    const encoded = btoa(encodeURIComponent(json))
    const url = `${window.location.origin}${window.location.pathname}#c=${encoded}`
    return url
  }, [config])

  const copyShareUrl = useCallback(async () => {
    const url = buildUrl()
    try {
      await navigator.clipboard.writeText(url)
      // also sync the address bar
      window.history.replaceState(null, '', `#c=${url.split('#c=')[1]}`)
      return url
    } catch {
      return url
    }
  }, [buildUrl])

  return { buildUrl, copyShareUrl }
}
