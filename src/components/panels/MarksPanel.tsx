import { Plus, X, CalendarHeart } from 'lucide-react'
import type { CalendarConfig, MarkedDate } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ColorPicker } from '@/components/ui/color-picker'
import { COUNTRIES, getHolidays } from '@/lib/holidays'
import { toISODate } from '@/lib/date-utils'
import { Row, RowInline, PanelGroup } from './PanelGroup'

type Props = {
  config: CalendarConfig
  onPatch: (patch: Partial<CalendarConfig>) => void
  onAddMark: (m: MarkedDate) => void
  onUpdateMark: (id: string, patch: Partial<MarkedDate>) => void
  onRemoveMark: (id: string) => void
}

const EMOJI_QUICK = ['🎂', '🎉', '❤️', '⭐', '📌', '🌸', '🍰', '🎁', '🏖️', '✈️', '📝', '💼']

export function MarksPanel({ config, onPatch, onAddMark, onUpdateMark, onRemoveMark }: Props) {
  const todayIso = toISODate(new Date())

  function importHolidaysAsMarks() {
    if (!config.holidayCountry) return
    const set = new Set(config.markedDates.map((m) => m.date))
    const fresh = getHolidays(config.holidayCountry, config.startYear)
      .filter((h) => !set.has(h.date))
      .map((h) => ({
        id: `${h.date}-${Math.random().toString(36).slice(2, 6)}`,
        date: h.date,
        label: h.name,
      } as MarkedDate))
    onPatch({ markedDates: [...config.markedDates, ...fresh] })
  }

  return (
    <div className="space-y-5">
      <PanelGroup title="Holidays">
        <RowInline label="Show on calendar">
          <Switch checked={config.showHolidays} onCheckedChange={(v) => onPatch({ showHolidays: v })} />
        </RowInline>
        <RowInline label="Country">
          <Select
            value={config.holidayCountry ?? ''}
            onValueChange={(v) => onPatch({ holidayCountry: v || null })}
          >
            <SelectTrigger className="h-8 w-44 text-xs"><SelectValue placeholder="Select country" /></SelectTrigger>
            <SelectContent>
              {COUNTRIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  <span className="mr-2">{c.flag}</span>{c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RowInline>
        {config.holidayCountry && (
          <Button variant="outline" size="sm" onClick={importHolidaysAsMarks} className="w-full">
            <CalendarHeart />
            Import as marks
          </Button>
        )}
      </PanelGroup>

      <PanelGroup title="Countdown">
        <Row label="Target date">
          <Input
            type="date"
            value={config.countdownTo ?? ''}
            onChange={(e) => onPatch({ countdownTo: e.target.value || null })}
            className="text-xs"
          />
        </Row>
        {config.countdownTo && (
          <Row label="Label">
            <Input
              value={config.countdownLabel}
              onChange={(e) => onPatch({ countdownLabel: e.target.value })}
              placeholder="e.g. our anniversary"
              className="text-xs"
            />
          </Row>
        )}
      </PanelGroup>

      <PanelGroup title="Marked dates">
        <div className="space-y-2">
          {config.markedDates.length === 0 && (
            <p className="text-xs text-muted-foreground/70 text-center py-3 border border-dashed rounded-md">
              No marks yet. Add a date to highlight, with an emoji, label, or color.
            </p>
          )}
          {config.markedDates.map((m) => (
            <MarkItem key={m.id} mark={m} onChange={(p) => onUpdateMark(m.id, p)} onRemove={() => onRemoveMark(m.id)} />
          ))}
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => onAddMark({ id: `m-${Date.now()}`, date: todayIso, symbol: '⭐' })}
          >
            <Plus />Add marked date
          </Button>
        </div>
      </PanelGroup>

      <PanelGroup title="Caption / footnote">
        <Row label="Note under calendars">
          <Input
            value={config.pageNote}
            onChange={(e) => onPatch({ pageNote: e.target.value })}
            placeholder="e.g. Q3 2026 planning"
            className="text-xs"
          />
        </Row>
        <ColorPicker label="Note color" value={config.pageNoteColor} onChange={(v) => onPatch({ pageNoteColor: v })} />
      </PanelGroup>
    </div>
  )
}

function MarkItem({
  mark,
  onChange,
  onRemove,
}: {
  mark: MarkedDate
  onChange: (patch: Partial<MarkedDate>) => void
  onRemove: () => void
}) {
  return (
    <div className="rounded-md border bg-card p-2 space-y-2">
      <div className="flex items-center gap-2">
        <Input
          type="date"
          value={mark.date}
          onChange={(e) => onChange({ date: e.target.value })}
          className="h-7 text-xs flex-1"
        />
        <Button variant="ghost" size="icon-sm" onClick={onRemove}><X /></Button>
      </div>
      <div className="flex items-center gap-2">
        <Input
          value={mark.symbol ?? ''}
          onChange={(e) => onChange({ symbol: e.target.value })}
          placeholder="emoji"
          className="h-7 text-xs w-16 text-center"
          maxLength={2}
        />
        <Input
          value={mark.label ?? ''}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder="label"
          className="h-7 text-xs flex-1"
        />
        <ColorPicker value={mark.color ?? '#fef3c7'} onChange={(v) => onChange({ color: v })} />
      </div>
      <div className="flex flex-wrap gap-1">
        {EMOJI_QUICK.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => onChange({ symbol: e })}
            className="h-6 w-6 rounded text-xs hover:bg-muted transition-colors"
          >
            {e}
          </button>
        ))}
      </div>
    </div>
  )
}
