import type { CalendarConfig } from '@/lib/types'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Combobox } from '@/components/ui/combobox'
import { Row, RowInline, PanelGroup } from './PanelGroup'
import { LOCALES } from '@/lib/locales'
import { useCalendarConfig, useCalendarStore } from '@/hooks/useCalendarStore'

export function DisplayPanel() {
  const config = useCalendarConfig()
  const patch = useCalendarStore((s) => s.patch)

  return (
    <div className="space-y-5">
      <PanelGroup title="Visibility">
        <RowInline label="Today indicator">
          <Switch checked={config.showToday} onCheckedChange={(v) => patch({ showToday: v })} />
        </RowInline>
        <RowInline label="Month name">
          <Switch checked={config.showMonthName} onCheckedChange={(v) => patch({ showMonthName: v })} />
        </RowInline>
        <RowInline label="Year">
          <Switch checked={config.showYear} onCheckedChange={(v) => patch({ showYear: v })} />
        </RowInline>
        <RowInline label="Day labels">
          <Switch checked={config.showDayLabels} onCheckedChange={(v) => patch({ showDayLabels: v })} />
        </RowInline>
        <RowInline label="Week numbers (ISO)">
          <Switch checked={config.showWeekNumbers} onCheckedChange={(v) => patch({ showWeekNumbers: v })} />
        </RowInline>
        <RowInline label="Adjacent month days">
          <Switch checked={config.showAdjacentDays} onCheckedChange={(v) => patch({ showAdjacentDays: v })} />
        </RowInline>
      </PanelGroup>

      <PanelGroup title="Format">
        <RowInline label="Month name style">
          <Select value={config.monthNameStyle} onValueChange={(v) => patch({ monthNameStyle: v as CalendarConfig['monthNameStyle'] })}>
            <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="long">Long (January)</SelectItem>
              <SelectItem value="short">Short (Jan)</SelectItem>
              <SelectItem value="narrow">Narrow (J)</SelectItem>
              <SelectItem value="numeric">Numeric (01)</SelectItem>
            </SelectContent>
          </Select>
        </RowInline>
        <Row label="Day label style">
          <ToggleGroup
            size="sm"
            type="single"
            value={config.dayLabelStyle}
            onValueChange={(v) => v && patch({ dayLabelStyle: v as CalendarConfig['dayLabelStyle'] })}
            className="w-full grid grid-cols-3"
          >
            <ToggleGroupItem value="narrow">M</ToggleGroupItem>
            <ToggleGroupItem value="short">Mon</ToggleGroupItem>
            <ToggleGroupItem value="long">Monday</ToggleGroupItem>
          </ToggleGroup>
        </Row>
      </PanelGroup>

      <PanelGroup title="Locale">
        <RowInline label="Language">
          <div className="w-44">
            <Combobox
              value={config.locale}
              onChange={(v) => patch({ locale: v })}
              searchPlaceholder="Search languages…"
              options={LOCALES.map((l) => ({
                value: l.code,
                label: l.name,
                hint: l.native,
                keywords: [l.code, l.native],
              }))}
            />
          </div>
        </RowInline>
        <Row label="Week starts on">
          <ToggleGroup
            size="sm"
            type="single"
            value={String(config.weekStart)}
            onValueChange={(v) => v && patch({ weekStart: Number(v) as 0 | 1 | 6 })}
            className="w-full grid grid-cols-3"
          >
            <ToggleGroupItem value="0">Sun</ToggleGroupItem>
            <ToggleGroupItem value="1">Mon</ToggleGroupItem>
            <ToggleGroupItem value="6">Sat</ToggleGroupItem>
          </ToggleGroup>
        </Row>
      </PanelGroup>
    </div>
  )
}
