import { cn } from '@/lib/utils'

type Props = {
  title: string
  hint?: React.ReactNode
  className?: string
  children: React.ReactNode
}

export function ToolCard({ title, hint, className, children }: Props) {
  return (
    <section className={cn('rounded-2xl border bg-card p-5 shadow-sm', className)}>
      <header className="mb-4 flex items-baseline justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{title}</h3>
        {hint && <span className="text-[10px] text-muted-foreground/60">{hint}</span>}
      </header>
      <div>{children}</div>
    </section>
  )
}
