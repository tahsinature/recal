import { useMemo, useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { toISODate, fromISODate } from '@/lib/date-utils'
import { ToolCard } from './ToolCard'

type Unit = 'days' | 'weeks' | 'months' | 'years'

export function DateMathWidget() {
  const today = useMemo(() => toISODate(new Date()), [])
  const [base, setBase] = useState(today)
  const [amount, setAmount] = useState(30)
  const [unit, setUnit] = useState<Unit>('days')
  const [sign, setSign] = useState<1 | -1>(1)

  const result = useMemo(() => {
    const d = fromISODate(base)
    const n = amount * sign
    if (unit === 'days') d.setDate(d.getDate() + n)
    else if (unit === 'weeks') d.setDate(d.getDate() + n * 7)
    else if (unit === 'months') d.setMonth(d.getMonth() + n)
    else d.setFullYear(d.getFullYear() + n)
    return d
  }, [base, amount, unit, sign])

  const resultLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(result)

  return (
    <ToolCard title="Date math" hint="add or subtract">
      <div className="space-y-3">
        <div>
          <Label className="mb-1.5 block">Start date</Label>
          <Input type="date" value={base} onChange={(e) => setBase(e.target.value)} className="text-xs" />
        </div>

        <div className="flex items-end gap-2">
          <div className="flex-shrink-0">
            <Label className="mb-1.5 block">Direction</Label>
            <div className="flex gap-1">
              <Button variant={sign === 1 ? 'default' : 'outline'} size="icon-sm" onClick={() => setSign(1)}><Plus /></Button>
              <Button variant={sign === -1 ? 'default' : 'outline'} size="icon-sm" onClick={() => setSign(-1)}><Minus /></Button>
            </div>
          </div>
          <div className="flex-1">
            <Label className="mb-1.5 block">Amount</Label>
            <Input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
              className="text-xs"
            />
          </div>
          <div className="flex-1">
            <Label className="mb-1.5 block">Unit</Label>
            <Select value={unit} onValueChange={(v) => setUnit(v as Unit)}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="days">Days</SelectItem>
                <SelectItem value="weeks">Weeks</SelectItem>
                <SelectItem value="months">Months</SelectItem>
                <SelectItem value="years">Years</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 rounded-lg bg-muted/40 p-3 text-center">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Result</div>
          <div className="mt-1 font-display text-2xl leading-tight">{resultLabel}</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">{toISODate(result)}</div>
        </div>
      </div>
    </ToolCard>
  )
}
