import { useState } from 'react'
import { Plus, X, ArrowUp, ArrowDown, Rows, Columns, Grid3x3, BookOpen } from 'lucide-react'
import type { CalendarConfig, MonthRef } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Combobox } from '@/components/ui/combobox'
import { PAGE_SIZES } from '@/lib/page-sizes'
import { Row, RowInline, PanelGroup } from './PanelGroup'
import { useCalendarConfig, useCalendarStore } from '@/hooks/useCalendarStore'

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']

export function LayoutPanel() {
  const config = useCalendarConfig()
  const patch = useCalendarStore((s) => s.patch)
  const setMonths = useCalendarStore((s) => s.setMonths)
  const addMonth = useCalendarStore((s) => s.addMonth)
  const removeMonth = useCalendarStore((s) => s.removeMonth)
  const moveMonth = useCalendarStore((s) => s.moveMonth)

  return (
    <div className="space-y-5">
      <PanelGroup title={`Months · ${config.months.length}`}>
        <MonthsList
          months={config.months}
          onRemove={removeMonth}
          onMove={moveMonth}
        />
        <AddMonthControl
          existing={config.months}
          onAdd={addMonth}
        />
        <QuickPresets onApply={setMonths} />
      </PanelGroup>

      <PanelGroup title="Arrangement">
        <ToggleGroup
          type="single"
          value={config.arrangement}
          onValueChange={(v) => v && patch({ arrangement: v as CalendarConfig['arrangement'] })}
          className="w-full grid grid-cols-4"
        >
          <ToggleGroupItem value="row" className="flex-col gap-0.5 h-12 text-[10px]"><Columns className="size-3.5" />Row</ToggleGroupItem>
          <ToggleGroupItem value="column" className="flex-col gap-0.5 h-12 text-[10px]"><Rows className="size-3.5" />Column</ToggleGroupItem>
          <ToggleGroupItem value="grid" className="flex-col gap-0.5 h-12 text-[10px]"><Grid3x3 className="size-3.5" />Grid</ToggleGroupItem>
          <ToggleGroupItem value="spread" className="flex-col gap-0.5 h-12 text-[10px]"><BookOpen className="size-3.5" />Spread</ToggleGroupItem>
        </ToggleGroup>

        {config.arrangement === 'grid' && (
          <Row label={`Columns · ${config.gridColumns}`}>
            <Slider min={2} max={6} step={1} value={[config.gridColumns]} onValueChange={([v]) => patch({ gridColumns: v })} />
          </Row>
        )}

        <Row label={`Gap between calendars · ${config.pageGap}px`}>
          <Slider min={0} max={60} step={2} value={[config.pageGap]} onValueChange={([v]) => patch({ pageGap: v })} />
        </Row>
      </PanelGroup>

      <PanelGroup title="Page">
        <RowInline label="Page size">
          <Select value={config.pageSize} onValueChange={(v) => patch({ pageSize: v as CalendarConfig['pageSize'] })}>
            <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(PAGE_SIZES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </RowInline>

        <Row label={`Page padding · ${config.pagePadding}px`}>
          <Slider min={0} max={120} step={4} value={[config.pagePadding]} onValueChange={([v]) => patch({ pagePadding: v })} />
        </Row>
      </PanelGroup>
    </div>
  )
}

function MonthsList({
  months,
  onRemove,
  onMove,
}: {
  months: MonthRef[]
  onRemove: (i: number) => void
  onMove: (from: number, to: number) => void
}) {
  return (
    <div className="space-y-1">
      {months.map((m, i) => (
        <div
          key={`${m.year}-${m.month}-${i}`}
          className="group flex items-center gap-2 rounded-md border bg-card px-2 py-1.5 text-xs"
        >
          <span className="w-5 text-center text-muted-foreground/60 tabular-nums">{i + 1}</span>
          <span className="flex-1 font-medium">
            {MONTH_NAMES[m.month]} <span className="text-muted-foreground">{m.year}</span>
          </span>
          <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
            <Button variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => onMove(i, i - 1)}>
              <ArrowUp className="size-3" />
            </Button>
            <Button variant="ghost" size="icon-sm" disabled={i === months.length - 1} onClick={() => onMove(i, i + 1)}>
              <ArrowDown className="size-3" />
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={months.length <= 1}
            onClick={() => onRemove(i)}
            aria-label="Remove month"
          >
            <X className="size-3" />
          </Button>
        </div>
      ))}
    </div>
  )
}

function AddMonthControl({
  existing,
  onAdd,
}: {
  existing: MonthRef[]
  onAdd: (ref: MonthRef) => void
}) {
  const [open, setOpen] = useState(false)
  const lastEntry = existing[existing.length - 1]
  const defaultYear = lastEntry?.year ?? new Date().getFullYear()
  const defaultMonth = (() => {
    if (!lastEntry) return new Date().getMonth()
    // Suggest the next month after the last one
    let m = lastEntry.month + 1
    if (m > 11) m = 0
    return m
  })()

  const [year, setYear] = useState(defaultYear)
  const [month, setMonth] = useState(defaultMonth)

  function commit() {
    onAdd({ year, month })
    setOpen(false)
    // bump suggestion for next time the popover opens
    setMonth((m) => (m + 1 > 11 ? 0 : m + 1))
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="w-full">
          <Plus className="size-3.5" />Add month
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Month</label>
              <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MONTH_NAMES.map((name, i) => <SelectItem key={i} value={String(i)}>{name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Year</label>
              <Combobox
                value={String(year)}
                onChange={(v) => setYear(Number(v))}
                searchPlaceholder="Search year…"
                options={Array.from({ length: 30 }, (_, i) => defaultYear - 10 + i).map((y) => ({
                  value: String(y),
                  label: String(y),
                }))}
              />
            </div>
          </div>
          <Button size="sm" className="w-full" onClick={commit}>
            <Plus className="size-3.5" />Add
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function QuickPresets({ onApply }: { onApply: (months: MonthRef[]) => void }) {
  function range(start: MonthRef, count: number): MonthRef[] {
    const arr: MonthRef[] = []
    let m = start.month, y = start.year
    for (let i = 0; i < count; i++) {
      arr.push({ year: y, month: m })
      m++; if (m > 11) { m = 0; y++ }
    }
    return arr
  }

  const today = new Date()
  const here = { year: today.getFullYear(), month: today.getMonth() }

  const presets: { label: string; build: () => MonthRef[] }[] = [
    { label: 'This month', build: () => [here] },
    { label: 'Next 3', build: () => range(here, 3) },
    { label: 'Next 6', build: () => range(here, 6) },
    { label: 'This year', build: () => range({ year: today.getFullYear(), month: 0 }, 12) },
    { label: 'Next year', build: () => range({ year: today.getFullYear() + 1, month: 0 }, 12) },
    { label: 'Quarter', build: () => range({ year: today.getFullYear(), month: Math.floor(today.getMonth() / 3) * 3 }, 3) },
  ]

  return (
    <div className="space-y-1.5">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground/70">Quick presets</div>
      <div className="flex flex-wrap gap-1">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onApply(p.build())}
            className="rounded-full border border-foreground/15 bg-foreground/5 px-2.5 py-1 text-[10px] transition-colors hover:bg-foreground/10"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  )
}
