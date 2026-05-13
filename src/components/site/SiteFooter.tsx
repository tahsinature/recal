import { ArrowRight, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Route } from '@/hooks/useRoute'

type Props = {
  onNavigate: (r: Route) => void
}

export function SiteFooter({ onNavigate }: Props) {
  return (
    <footer className="border-t bg-muted/30 px-6 py-16">
      <div className="mx-auto flex max-w-6xl flex-col items-center text-center">
        <h2 className="font-display text-4xl md:text-5xl">Ready to design your calendar?</h2>
        <p className="mt-3 max-w-md text-sm text-muted-foreground">
          The Studio is one click away. Build it, share it, export it.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button size="lg" variant="accent" onClick={() => onNavigate('studio')}>
            <Wand2 />Open Studio<ArrowRight />
          </Button>
          <Button size="lg" variant="ghost" onClick={() => onNavigate('tools')}>
            Browse Tools
          </Button>
        </div>
        <p className="mt-10 text-[11px] text-muted-foreground/60">
          Recal · A beautiful calendar generator
        </p>
      </div>
    </footer>
  )
}
