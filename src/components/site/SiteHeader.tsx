import { Moon, Sun, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Route } from '@/hooks/useRoute'

type Props = {
  route: Route
  onNavigate: (r: Route) => void
}

const LINKS: { id: Route; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'tools', label: 'Tools' },
]

export function SiteHeader({ route, onNavigate }: Props) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  function toggleTheme() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/85 px-6 backdrop-blur">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="flex items-center gap-2 font-display text-xl leading-none tracking-tight"
      >
        <span
          aria-hidden
          className="inline-flex size-7 items-center justify-center rounded-md bg-foreground text-background text-[11px] font-bold"
        >
          R
        </span>
        <span className="font-semibold">Recal</span>
      </button>

      <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full border bg-card p-1">
        {LINKS.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => onNavigate(l.id)}
            className={cn(
              'rounded-full px-3.5 py-1 text-xs font-medium transition-colors',
              route === l.id ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {l.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon-sm" onClick={toggleTheme}>
          {dark ? <Sun /> : <Moon />}
        </Button>
        <Button variant="accent" size="sm" onClick={() => onNavigate('studio')}>
          <Wand2 />Open Studio
        </Button>
      </div>
    </header>
  )
}
