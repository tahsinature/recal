import { SiteHeader } from './SiteHeader'
import { HomeHero } from './HomeHero'
import { ThemeStrip } from './ThemeStrip'
import { SiteFooter } from './SiteFooter'
import type { Route } from '@/hooks/useRoute'
import { setLaunch } from '@/hooks/useStudioLaunch'

type Props = {
  route: Route
  onNavigate: (r: Route) => void
}

export function Home({ route, onNavigate }: Props) {
  function launchStudio(_r: Route, themeId?: string) {
    if (themeId) setLaunch({ themeId })
    onNavigate('studio')
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader route={route} onNavigate={onNavigate} />
      <main className="flex-1">
        <HomeHero onLaunchStudio={launchStudio} />
        <ThemeStrip onLaunchStudio={launchStudio} />
      </main>
      <SiteFooter onNavigate={onNavigate} />
    </div>
  )
}
