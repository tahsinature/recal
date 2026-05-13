import { useRoute } from '@/hooks/useRoute'
import { AppShell } from '@/components/studio/AppShell'
import { Home } from '@/components/site/Home'
import { Tools } from '@/components/site/Tools'

export default function App() {
  const { route, navigate } = useRoute()

  if (route === 'home') return <Home route={route} onNavigate={navigate} />
  if (route === 'tools') return <Tools route={route} onNavigate={navigate} />
  return <AppShell onNavigate={navigate} />
}
