import { Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useTick } from '@/hooks/useTick'
import { fmtDayInZone, fmtTimeInZone } from '@/lib/time-utils'
import { ToolCard } from './ToolCard'

const ZONES = [
  { id: 'UTC', label: 'UTC' },
  { id: 'America/Los_Angeles', label: 'Los Angeles' },
  { id: 'America/New_York', label: 'New York' },
  { id: 'America/Sao_Paulo', label: 'São Paulo' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Paris', label: 'Paris' },
  { id: 'Europe/Berlin', label: 'Berlin' },
  { id: 'Africa/Lagos', label: 'Lagos' },
  { id: 'Asia/Dubai', label: 'Dubai' },
  { id: 'Asia/Kolkata', label: 'Mumbai' },
  { id: 'Asia/Dhaka', label: 'Dhaka' },
  { id: 'Asia/Shanghai', label: 'Shanghai' },
  { id: 'Asia/Tokyo', label: 'Tokyo' },
  { id: 'Australia/Sydney', label: 'Sydney' },
]

const STORAGE_KEY = 'recal:clocks'

function loadInitial(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return ['UTC', 'America/New_York', 'Europe/London', 'Asia/Tokyo']
}

export function WorldClocksWidget() {
  const now = useTick(1000)
  const [zones, setZones] = useState<string[]>(loadInitial)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(zones)) } catch { /* ignore */ }
  }, [zones])

  return (
    <ToolCard title="World clocks" hint={`${zones.length} cities`}>
      <ul className="space-y-2">
        {zones.map((z) => {
          const label = ZONES.find((x) => x.id === z)?.label ?? z
          return (
            <li key={z} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2">
              <div>
                <div className="text-sm font-medium">{label}</div>
                <div className="text-[11px] text-muted-foreground">{fmtDayInZone(now, z)}</div>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-display text-2xl tabular-nums">{fmtTimeInZone(now, z)}</span>
                <Button variant="ghost" size="icon-sm" onClick={() => setZones((s) => s.filter((x) => x !== z))}>
                  <X />
                </Button>
              </div>
            </li>
          )
        })}
      </ul>

      {!adding ? (
        <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => setAdding(true)}>
          <Plus />Add city
        </Button>
      ) : (
        <div className="mt-3 flex gap-2">
          <Select onValueChange={(v) => {
            if (!zones.includes(v)) setZones((s) => [...s, v])
            setAdding(false)
          }}>
            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Pick a city…" /></SelectTrigger>
            <SelectContent>
              {ZONES.filter((z) => !zones.includes(z.id)).map((z) => (
                <SelectItem key={z.id} value={z.id}>{z.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="sm" onClick={() => setAdding(false)}>Cancel</Button>
        </div>
      )}
    </ToolCard>
  )
}
