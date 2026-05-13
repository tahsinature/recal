import { SiteHeader } from './SiteHeader'
import { HeroToday } from './HeroToday'
import { ThisMonthCard } from './ThisMonthCard'
import { ThemeGallery } from './ThemeGallery'
import { Features } from './Features'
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
        <HeroToday />
        <ThisMonthCard onLaunchStudio={launchStudio} />
        <ThemeGallery onLaunchStudio={launchStudio} />
        <Features />
      </main>
      <SiteFooter onNavigate={onNavigate} />
    </div>
  )
}
