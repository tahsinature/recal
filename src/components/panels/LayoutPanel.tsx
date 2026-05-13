import { ChevronLeft, ChevronRight, Rows, Columns, Grid3x3, BookOpen } from 'lucide-react'
import type { CalendarConfig } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PAGE_SIZES } from '@/lib/page-sizes'
import { Row, RowInline, PanelGroup } from './PanelGroup'

type Props = {
  config: CalendarConfig
  onPatch: (patch: Partial<CalendarConfig>) => void
}

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export function LayoutPanel({ config, onPatch }: Props) {
  function stepMonth(delta: number) {
    let m = config.startMonth + delta
    let y = config.startYear
    while (m < 0) { m += 12; y -= 1 }
    while (m > 11) { m -= 12; y += 1 }
    onPatch({ startMonth: m, startYear: y })
  }

  return (
    <div className="space-y-5">
      <PanelGroup title="Range">
        <Row label="Starting month">
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon-sm" onClick={() => stepMonth(-1)}>
              <ChevronLeft />
            </Button>
            <Select value={String(config.startMonth)} onValueChange={(v) => onPatch({ startMonth: Number(v) })}>
              <SelectTrigger className="h-8 flex-1 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {MONTH_NAMES.map((n, i) => <SelectItem key={i} value={String(i)}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={String(config.startYear)} onValueChange={(v) => onPatch({ startYear: Number(v) })}>
              <SelectTrigger className="h-8 w-20 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Array.from({ length: 30 }, (_, i) => config.startYear - 10 + i).map((y) => (
                  <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon-sm" onClick={() => stepMonth(1)}>
              <ChevronRight />
            </Button>
          </div>
        </Row>

        <Row label={`Number of months · ${config.monthCount}`}>
          <Slider
            min={1}
            max={12}
            step={1}
            value={[config.monthCount]}
            onValueChange={([v]) => onPatch({ monthCount: v })}
          />
        </Row>
      </PanelGroup>

      <PanelGroup title="Arrangement">
        <ToggleGroup
          type="single"
          value={config.arrangement}
          onValueChange={(v) => v && onPatch({ arrangement: v as CalendarConfig['arrangement'] })}
          className="w-full grid grid-cols-4"
        >
          <ToggleGroupItem value="row" className="flex-col gap-0.5 h-12 text-[10px]"><Columns className="size-3.5" />Row</ToggleGroupItem>
          <ToggleGroupItem value="column" className="flex-col gap-0.5 h-12 text-[10px]"><Rows className="size-3.5" />Column</ToggleGroupItem>
          <ToggleGroupItem value="grid" className="flex-col gap-0.5 h-12 text-[10px]"><Grid3x3 className="size-3.5" />Grid</ToggleGroupItem>
          <ToggleGroupItem value="spread" className="flex-col gap-0.5 h-12 text-[10px]"><BookOpen className="size-3.5" />Spread</ToggleGroupItem>
        </ToggleGroup>

        {config.arrangement === 'grid' && (
          <Row label={`Columns · ${config.gridColumns}`}>
            <Slider min={2} max={6} step={1} value={[config.gridColumns]} onValueChange={([v]) => onPatch({ gridColumns: v })} />
          </Row>
        )}

        <Row label={`Gap between calendars · ${config.pageGap}px`}>
          <Slider min={0} max={60} step={2} value={[config.pageGap]} onValueChange={([v]) => onPatch({ pageGap: v })} />
        </Row>
      </PanelGroup>

      <PanelGroup title="Page">
        <RowInline label="Page size">
          <Select value={config.pageSize} onValueChange={(v) => onPatch({ pageSize: v as CalendarConfig['pageSize'] })}>
            <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(PAGE_SIZES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </RowInline>

        <Row label={`Page padding · ${config.pagePadding}px`}>
          <Slider min={0} max={120} step={4} value={[config.pagePadding]} onValueChange={([v]) => onPatch({ pagePadding: v })} />
        </Row>
      </PanelGroup>
    </div>
  )
}
