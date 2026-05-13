import { ArrowUpRight } from 'lucide-react'
import type { Route } from '@/hooks/useRoute'

type Props = {
  onNavigate: (r: Route) => void
}

export function SiteFooter({ onNavigate }: Props) {
  return (
    <footer className="px-5 py-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        <span>recal / mini calendars for documents</span>
        <button
          type="button"
          onClick={() => onNavigate('studio')}
          className="group inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
        >
          <span>open studio</span>
          <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </button>
      </div>
    </footer>
  )
}
