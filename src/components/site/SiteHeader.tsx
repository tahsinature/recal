import { Moon, Sun, ArrowUpRight } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { cn } from '@/lib/utils'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { Route } from '@/hooks/useRoute'

type Props = {
  route: Route
  onNavigate: (r: Route) => void
}

const LINKS: { id: Route; label: string }[] = [
  { id: 'home', label: 'home' },
  { id: 'tools', label: 'tools' },
]

export function SiteHeader({ route, onNavigate }: Props) {
  const { dark, toggle } = useThemeMode()

  return (
    <header className="sticky top-0 z-30 h-11 border-b bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/55">
      <div className="mx-auto flex h-full max-w-6xl items-center gap-3 sm:gap-6 md:gap-8 px-4 sm:px-5 text-[12px] tabular-nums">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 font-medium text-foreground"
        >
          <Logo size={16} className="text-foreground" />
          <span className="lowercase tracking-tight">recal</span>
        </button>

        <span className="hidden sm:inline text-muted-foreground/40">/</span>

        <nav className="flex items-center gap-3 sm:gap-5">
          {LINKS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onNavigate(l.id)}
              className={cn(
                'relative -my-2 py-2 lowercase transition-colors',
                route === l.id
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {l.label}
              {route === l.id && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 -bottom-px h-px bg-foreground"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={toggle}
            aria-label="Toggle theme"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="group inline-flex items-center gap-1.5 text-foreground"
          >
            <span className="lowercase">studio</span>
            <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </header>
  )
}
