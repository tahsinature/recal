import { useCallback, useEffect, useState } from 'react'

export type Route = 'home' | 'tools' | 'studio'

function parse(): Route {
  if (typeof window === 'undefined') return 'home'
  const hash = window.location.hash.slice(1)
  if (!hash || hash === 'home' || hash === '/') return 'home'
  if (hash === 'tools' || hash === '/tools') return 'tools'
  // #studio or #c=... → studio
  if (hash === 'studio' || hash === '/studio' || hash.startsWith('c=')) return 'studio'
  return 'home'
}

export function useRoute(): { route: Route; navigate: (r: Route) => void } {
  const [route, setRoute] = useState<Route>(parse)

  useEffect(() => {
    function onHashChange() {
      setRoute(parse())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = useCallback((r: Route) => {
    // Preserve #c=... when navigating to studio? No — that's only set by share copy.
    const hash = r === 'home' ? '' : `#${r}`
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash || window.location.pathname + window.location.search)
      setRoute(r)
    }
  }, [])

  return { route, navigate }
}
