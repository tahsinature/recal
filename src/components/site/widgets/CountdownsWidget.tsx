import { useEffect, useMemo, useState } from 'react'
import { Plus, X, GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { fromISODate, toISODate } from '@/lib/date-utils'
import { diffInDays } from '@/lib/time-utils'
import { ToolCard } from './ToolCard'

type Countdown = {
  id: string
  label: string
  date: string
  emoji?: string
}

const STORAGE_KEY = 'recal:countdowns'

function loadInitial(): Countdown[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return []
}

export function CountdownsWidget() {
  const [list, setList] = useState<Countdown[]>(loadInitial)
  const [draft, setDraft] = useState<{ label: string; date: string; emoji: string }>({ label: '', date: toISODate(new Date()), emoji: '🎉' })
  const [adding, setAdding] = useState(false)
  const today = useMemo(() => new Date(), [])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)) } catch { /* ignore */ }
  }, [list])

  const sorted = useMemo(() => {
    return [...list]
      .map((c) => ({ ...c, days: diffInDays(today, fromISODate(c.date)) }))
      .sort((a, b) => {
        // upcoming first (positive), then past (negative)
        if (a.days >= 0 && b.days < 0) return -1
        if (a.days < 0 && b.days >= 0) return 1
        return a.days - b.days
      })
  }, [list, today])

  function add() {
    if (!draft.label.trim() || !draft.date) return
    setList((s) => [
      ...s,
      { id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label: draft.label.trim(), date: draft.date, emoji: draft.emoji },
    ])
    setDraft({ label: '', date: toISODate(new Date()), emoji: '🎉' })
    setAdding(false)
  }

  return (
    <ToolCard title="My countdowns" hint={`${list.length} saved`}>
      <ul className="space-y-2">
        {sorted.length === 0 && (
          <li className="rounded-md border border-dashed py-6 text-center text-xs text-muted-foreground">
            Add birthdays, anniversaries, deadlines, or any date you're counting toward.
          </li>
        )}
        {sorted.map((c) => (
          <li key={c.id} className="group flex items-center gap-3 rounded-lg bg-muted/40 px-3 py-2">
            <GripVertical className="size-3.5 text-muted-foreground/30" />
            <span className="text-xl leading-none">{c.emoji ?? '📌'}</span>
            <div className="flex-1 min-w-0">
              <div className="truncate text-sm font-medium">{c.label}</div>
              <div className="text-[11px] text-muted-foreground tabular-nums">{c.date}</div>
            </div>
            <div className="text-right">
              <div className="font-display text-xl leading-none tabular-nums">
                {Math.abs(c.days)}
              </div>
              <div className="text-[10px] text-muted-foreground">
                {c.days === 0 ? 'today' : c.days > 0 ? 'days to go' : 'days ago'}
              </div>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={() => setList((s) => s.filter((x) => x.id !== c.id))}>
              <X />
            </Button>
          </li>
        ))}
      </ul>

      {adding ? (
        <div className="mt-3 space-y-2 rounded-md border bg-background/50 p-3">
          <div className="flex gap-2">
            <Input
              value={draft.emoji}
              onChange={(e) => setDraft((d) => ({ ...d, emoji: e.target.value }))}
              className="h-8 w-14 text-center text-xs"
              maxLength={2}
            />
            <Input
              value={draft.label}
              onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
              placeholder="What's the occasion?"
              className="h-8 text-xs"
              onKeyDown={(e) => e.key === 'Enter' && add()}
            />
          </div>
          <div>
            <Label className="mb-1.5 block">Date</Label>
            <Input
              type="date"
              value={draft.date}
              onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
              className="h-8 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setAdding(false)}>Cancel</Button>
            <Button size="sm" onClick={add}>Add</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => setAdding(true)}>
          <Plus />Add countdown
        </Button>
      )}
    </ToolCard>
  )
}
