import { useState } from 'react'
import { Plus, X, CalendarHeart, Pencil } from 'lucide-react'
import type { FooterSettings, MarkedDate, MarkedDatePatch } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Combobox } from '@/components/ui/combobox'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ColorPicker } from '@/components/ui/color-picker'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { COUNTRIES, getHolidays } from '@/lib/holidays'
import { toISODate, fromISODate } from '@/lib/date-utils'
import { emptyMarkForKind, formatMarkDates } from '@/lib/marks'
import { RowInline, PanelGroup, Row } from './PanelGroup'
import { useCalendarConfig, useCalendarStore } from '@/hooks/useCalendarStore'

const EMOJI_QUICK = ['🎂', '🎉', '❤️', '⭐', '📌', '🌸', '🍰', '🎁', '🏖️', '✈️', '📝', '💼']

export function MarksPanel() {
  const config = useCalendarConfig()
  const patch = useCalendarStore((s) => s.patch)
  const addMark = useCalendarStore((s) => s.addMark)
  const updateMark = useCalendarStore((s) => s.updateMark)
  const removeMark = useCalendarStore((s) => s.removeMark)

  const [editingId, setEditingId] = useState<string | null>(null)
  const editingMark = config.markedDates.find((m) => m.id === editingId) ?? null

  const todayIso = toISODate(new Date())

  function importHolidaysAsMarks() {
    if (!config.holidayCountry) return
    const year = config.months[0]?.year ?? new Date().getFullYear()
    const existingSingleDates = new Set(
      config.markedDates.flatMap((m) => (m.kind === 'single' ? [m.date] : []))
    )
    const fresh: MarkedDate[] = getHolidays(config.holidayCountry, year)
      .filter((h) => !existingSingleDates.has(h.date))
      .map((h) => ({
        id: `${h.date}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'single',
        date: h.date,
        label: h.name,
      }))
    patch({ markedDates: [...config.markedDates, ...fresh] })
  }

  function addNewMark() {
    const id = `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    addMark({ id, kind: 'single', date: todayIso, symbol: '⭐' })
    setEditingId(id) // open editor immediately
  }

  return (
    <div className="space-y-5">
      <PanelGroup title="Holidays">
        <RowInline label="Show on calendar">
          <Switch checked={config.showHolidays} onCheckedChange={(v) => patch({ showHolidays: v })} />
        </RowInline>
        <RowInline label="Country">
          <div className="w-44">
            <Combobox
              value={config.holidayCountry ?? ''}
              onChange={(v) => patch({ holidayCountry: v || null })}
              placeholder="Select country"
              searchPlaceholder="Search countries…"
              emptyText="No country."
              options={COUNTRIES.map((c) => ({
                value: c.code,
                label: c.name,
                leading: <span>{c.flag}</span>,
                keywords: [c.code],
              }))}
            />
          </div>
        </RowInline>
        {config.holidayCountry && (
          <Button variant="outline" size="sm" onClick={importHolidaysAsMarks} className="w-full">
            <CalendarHeart />
            Import as marks
          </Button>
        )}
      </PanelGroup>

      <PanelGroup title="Marked dates">
        <div className="space-y-1.5">
          {config.markedDates.length === 0 && (
            <p className="text-xs text-muted-foreground/70 text-center py-3 border border-dashed rounded-md">
              No marks yet. Add a date to highlight, with an emoji, label, or color.
            </p>
          )}
          {config.markedDates.map((m) => (
            <MarkRow
              key={m.id}
              mark={m}
              locale={config.locale}
              onEdit={() => setEditingId(m.id)}
              onRemove={() => removeMark(m.id)}
            />
          ))}
          <Button variant="outline" size="sm" className="w-full" onClick={addNewMark}>
            <Plus />Add marked date
          </Button>
        </div>
      </PanelGroup>

      <PanelGroup title="Caption / footnote">
        <Row label="Note under calendars">
          <Input
            value={config.pageNote}
            onChange={(e) => patch({ pageNote: e.target.value })}
            placeholder="e.g. Q3 2026 planning"
            className="text-xs"
          />
        </Row>
        <ColorPicker label="Note color" value={config.pageNoteColor} onChange={(v) => patch({ pageNoteColor: v })} />
      </PanelGroup>

      <FooterStyleControls
        fs={config.footerSettings}
        onChange={(patchFs) => patch({ footerSettings: { ...config.footerSettings, ...patchFs } })}
      />

      <MarkEditorDialog
        mark={editingMark}
        onChange={(p) => editingMark && updateMark(editingMark.id, p)}
        onClose={() => setEditingId(null)}
        onRemove={() => {
          if (editingMark) {
            removeMark(editingMark.id)
            setEditingId(null)
          }
        }}
      />
    </div>
  )
}

function MarkRow({
  mark,
  locale,
  onEdit,
  onRemove,
}: {
  mark: MarkedDate
  locale: string
  onEdit: () => void
  onRemove: () => void
}) {
  const dateSummary = (() => {
    if (mark.kind === 'single') {
      return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' }).format(
        fromISODate(mark.date)
      )
    }
    if (mark.kind === 'range') {
      return formatMarkDates(mark, locale)
    }
    return `${mark.dates.length} ${mark.dates.length === 1 ? 'date' : 'dates'}`
  })()

  return (
    <div className="group flex items-center gap-2 rounded-md border bg-card pl-2 pr-1 py-1.5 transition-colors hover:border-foreground/30">
      <button
        type="button"
        onClick={onEdit}
        className="flex flex-1 items-center gap-2 min-w-0 text-left"
      >
        <span
          aria-hidden
          className="size-3 shrink-0 rounded-sm border border-foreground/10"
          style={{ background: mark.color ?? '#fef3c7' }}
        />
        <span className="text-base leading-none">{mark.symbol || '·'}</span>
        <div className="flex-1 min-w-0">
          <div className="truncate text-xs font-medium">
            {mark.label || <span className="italic text-muted-foreground">untitled</span>}
          </div>
          <div className="truncate text-[10px] text-muted-foreground tabular-nums">{dateSummary}</div>
        </div>
      </button>
      <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label="Edit"><Pencil className="size-3" /></Button>
      <Button variant="ghost" size="icon-sm" onClick={onRemove} aria-label="Remove"><X className="size-3" /></Button>
    </div>
  )
}

function MarkEditorDialog({
  mark,
  onChange,
  onClose,
  onRemove,
}: {
  mark: MarkedDate | null
  onChange: (patch: MarkedDatePatch) => void
  onClose: () => void
  onRemove: () => void
}) {
  return (
    <Dialog open={!!mark} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit marked date</DialogTitle>
          <DialogDescription>Single day, a range, or multiple dates — they share the same title and styling.</DialogDescription>
        </DialogHeader>
        {mark && <MarkEditorBody mark={mark} onChange={onChange} />}
        <DialogFooter className="flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={onRemove}><X />Delete</Button>
          <Button variant="default" size="sm" onClick={onClose}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function MarkEditorBody({
  mark,
  onChange,
}: {
  mark: MarkedDate
  onChange: (patch: MarkedDatePatch) => void
}) {
  function switchKind(next: MarkedDate['kind']) {
    if (next === mark.kind) return
    const carry =
      mark.kind === 'single'
        ? mark.date
        : mark.kind === 'range'
        ? mark.start
        : mark.dates[0] ?? toISODate(new Date())
    onChange({
      date: undefined,
      start: undefined,
      end: undefined,
      dates: undefined,
      ...emptyMarkForKind(next, carry),
    })
  }

  return (
    <div className="space-y-3">
      <ToggleGroup
        size="sm"
        type="single"
        value={mark.kind}
        onValueChange={(v) => v && switchKind(v as MarkedDate['kind'])}
        className="grid grid-cols-3"
      >
        <ToggleGroupItem value="single">Single</ToggleGroupItem>
        <ToggleGroupItem value="range">Range</ToggleGroupItem>
        <ToggleGroupItem value="multi">Multi</ToggleGroupItem>
      </ToggleGroup>

      <MarkDateEditor mark={mark} onChange={onChange} />

      {mark.kind === 'range' && (
        <p className="text-[11px] text-muted-foreground/70">
          Spans any number of days, can cross months.
        </p>
      )}

      <div className="flex items-center gap-2">
        <Input
          value={mark.symbol ?? ''}
          onChange={(e) => onChange({ symbol: e.target.value })}
          placeholder="emoji"
          className="h-8 text-xs w-16 text-center"
          maxLength={2}
        />
        <Input
          value={mark.label ?? ''}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder="Title (e.g. Birthday)"
          className="h-8 text-sm flex-1"
        />
        <ColorPicker value={mark.color ?? '#fef3c7'} onChange={(v) => onChange({ color: v })} />
      </div>

      <div className="flex flex-wrap gap-1">
        {EMOJI_QUICK.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => onChange({ symbol: e })}
            className="h-7 w-7 rounded text-sm hover:bg-muted transition-colors"
          >
            {e}
          </button>
        ))}
      </div>

      <Input
        value={mark.description ?? ''}
        onChange={(e) => onChange({ description: e.target.value })}
        placeholder="Description (optional)"
        className="h-8 text-sm"
      />

      <div className="space-y-2 pt-2 border-t">
        <RowInline label="Show title under date">
          <Switch
            checked={mark.showLabelUnderDay ?? false}
            onCheckedChange={(v) => onChange({ showLabelUnderDay: v })}
          />
        </RowInline>
        <RowInline label="Show under calendar">
          <Switch
            checked={mark.showInFooter ?? false}
            onCheckedChange={(v) => onChange({ showInFooter: v })}
          />
        </RowInline>
      </div>
    </div>
  )
}

function MarkDateEditor({
  mark,
  onChange,
}: {
  mark: MarkedDate
  onChange: (patch: MarkedDatePatch) => void
}) {
  if (mark.kind === 'single') {
    return (
      <Input
        type="date"
        value={mark.date}
        onChange={(e) => onChange({ date: e.target.value })}
        className="h-8 text-sm w-full"
      />
    )
  }

  if (mark.kind === 'range') {
    return (
      <div className="flex items-center gap-2">
        <Input
          type="date"
          value={mark.start}
          onChange={(e) => {
            const newStart = e.target.value
            const patch: MarkedDatePatch = { start: newStart }
            if (mark.end && newStart > mark.end) patch.end = newStart
            onChange(patch)
          }}
          className="h-8 text-sm flex-1"
        />
        <span className="text-xs text-muted-foreground">to</span>
        <Input
          type="date"
          value={mark.end}
          min={mark.start}
          onChange={(e) => {
            const v = e.target.value
            if (!v || (mark.start && v < mark.start)) return
            onChange({ end: v })
          }}
          className="h-8 text-sm flex-1"
        />
      </div>
    )
  }

  // multi
  return (
    <div className="space-y-1.5">
      {mark.dates.map((d, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            type="date"
            value={d}
            onChange={(e) => {
              const next = [...mark.dates]
              next[i] = e.target.value
              onChange({ dates: next })
            }}
            className="h-8 text-sm flex-1"
          />
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={mark.dates.length <= 1}
            onClick={() => onChange({ dates: mark.dates.filter((_, j) => j !== i) })}
          >
            <X className="size-3" />
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={() => {
          const last = mark.dates[mark.dates.length - 1] ?? toISODate(new Date())
          onChange({ dates: [...mark.dates, last] })
        }}
      >
        <Plus className="size-3" />Add date
      </Button>
    </div>
  )
}

function FooterStyleControls({
  fs,
  onChange,
}: {
  fs: FooterSettings
  onChange: (patch: Partial<FooterSettings>) => void
}) {
  return (
    <PanelGroup title="Footer style">
      <Row label="Style">
        <Select value={fs.style} onValueChange={(v) => onChange({ style: v as FooterSettings['style'] })}>
          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="chip">Chip — colored pill</SelectItem>
            <SelectItem value="inline">Inline — colored text</SelectItem>
            <SelectItem value="underline">Underline — colored line</SelectItem>
            <SelectItem value="card">Card — tinted block</SelectItem>
            <SelectItem value="plain">Plain — no colors</SelectItem>
          </SelectContent>
        </Select>
      </Row>

      <Row label="Alignment">
        <ToggleGroup
          size="sm"
          type="single"
          value={fs.align}
          onValueChange={(v) => v && onChange({ align: v as FooterSettings['align'] })}
          className="w-full grid grid-cols-3"
        >
          <ToggleGroupItem value="left">Left</ToggleGroupItem>
          <ToggleGroupItem value="center">Center</ToggleGroupItem>
          <ToggleGroupItem value="right">Right</ToggleGroupItem>
        </ToggleGroup>
      </Row>

      <Row label="Density">
        <ToggleGroup
          size="sm"
          type="single"
          value={fs.density}
          onValueChange={(v) => v && onChange({ density: v as FooterSettings['density'] })}
          className="w-full grid grid-cols-3"
        >
          <ToggleGroupItem value="tight">Tight</ToggleGroupItem>
          <ToggleGroupItem value="normal">Normal</ToggleGroupItem>
          <ToggleGroupItem value="loose">Loose</ToggleGroupItem>
        </ToggleGroup>
      </Row>

      <Row label="Date format">
        <Select value={fs.dateFormat} onValueChange={(v) => onChange({ dateFormat: v as FooterSettings['dateFormat'] })}>
          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="long">Long (May 27 – 29, 2026)</SelectItem>
            <SelectItem value="short">Short (May 27)</SelectItem>
            <SelectItem value="numeric">Numeric (2026-05-27)</SelectItem>
            <SelectItem value="iso">ISO</SelectItem>
          </SelectContent>
        </Select>
      </Row>

      <Row label={`Font size · ${fs.fontSize}px`}>
        <Slider
          min={9}
          max={18}
          step={1}
          value={[fs.fontSize]}
          onValueChange={([v]) => onChange({ fontSize: v })}
        />
      </Row>

      <Row label="Separator">
        <ToggleGroup
          size="sm"
          type="single"
          value={fs.separator}
          onValueChange={(v) => v && onChange({ separator: v })}
          className="w-full grid grid-cols-5"
        >
          <ToggleGroupItem value="·">·</ToggleGroupItem>
          <ToggleGroupItem value="—">—</ToggleGroupItem>
          <ToggleGroupItem value="/">/</ToggleGroupItem>
          <ToggleGroupItem value="→">→</ToggleGroupItem>
          <ToggleGroupItem value="|">|</ToggleGroupItem>
        </ToggleGroup>
      </Row>

      <div className="space-y-1 pt-1 border-t">
        <RowInline label="Show emoji">
          <Switch checked={fs.showEmoji} onCheckedChange={(v) => onChange({ showEmoji: v })} />
        </RowInline>
        <RowInline label="Show title">
          <Switch checked={fs.showTitle} onCheckedChange={(v) => onChange({ showTitle: v })} />
        </RowInline>
        <RowInline label="Show description">
          <Switch checked={fs.showDescription} onCheckedChange={(v) => onChange({ showDescription: v })} />
        </RowInline>
        <RowInline label="Show date">
          <Switch checked={fs.showDate} onCheckedChange={(v) => onChange({ showDate: v })} />
        </RowInline>
      </div>
    </PanelGroup>
  )
}
