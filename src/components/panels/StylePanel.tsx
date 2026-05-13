import type { CalendarConfig, Theme } from '@/lib/types'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ColorPicker } from '@/components/ui/color-picker'
import { THEMES } from '@/lib/themes'
import { FONTS, ensureFontLoaded } from '@/lib/fonts'
import { useEffect } from 'react'
import { Row, RowInline, PanelGroup } from './PanelGroup'

type Props = {
  config: CalendarConfig
  onSetTheme: (id: string) => void
  onPatchTheme: (patch: Partial<Theme>) => void
  onPatch: (patch: Partial<CalendarConfig>) => void
}

export function StylePanel({ config, onSetTheme, onPatchTheme, onPatch }: Props) {
  useEffect(() => {
    ensureFontLoaded(config.theme.fontFamily)
  }, [config.theme.fontFamily])

  useEffect(() => {
    // Preload all theme fonts upfront so preview is fluid
    for (const t of THEMES) ensureFontLoaded(t.fontFamily)
  }, [])

  return (
    <div className="space-y-5">
      <PanelGroup title="Theme presets">
        <div className="grid grid-cols-2 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSetTheme(t.id)}
              className={
                'group flex flex-col items-stretch rounded-md border bg-card p-2 text-left transition hover:border-accent/60 hover:shadow-sm ' +
                (config.themeId === t.id ? 'border-accent ring-1 ring-accent/40' : '')
              }
            >
              <div
                className="rounded-sm h-10 flex items-center justify-center text-[10px] font-medium mb-1.5"
                style={{
                  background: t.surfaceBg.startsWith('rgba') ? '#e0e7ff' : t.surfaceBg,
                  color: t.headerColor,
                  border: t.surfaceBorder === 'transparent' ? '1px solid transparent' : `1px solid ${t.surfaceBorder}`,
                  fontFamily: t.fontFamily,
                }}
              >
                Aa
              </div>
              <span className="text-[11px] font-medium text-foreground">{t.name}</span>
            </button>
          ))}
        </div>
      </PanelGroup>

      <PanelGroup title="Typography">
        <RowInline label="Font">
          <Select value={config.theme.fontFamily} onValueChange={(v) => { ensureFontLoaded(v); onPatchTheme({ fontFamily: v }) }}>
            <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {FONTS.map((f) => (
                <SelectItem key={f.name} value={f.name}>
                  <span style={{ fontFamily: f.stack }}>{f.name}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RowInline>
        <Row label={`Header size · ${config.theme.fontSizeHeader}px`}>
          <Slider min={10} max={40} step={1} value={[config.theme.fontSizeHeader]} onValueChange={([v]) => onPatchTheme({ fontSizeHeader: v })} />
        </Row>
        <Row label={`Day number size · ${config.theme.fontSizeBase}px`}>
          <Slider min={9} max={22} step={1} value={[config.theme.fontSizeBase]} onValueChange={([v]) => onPatchTheme({ fontSizeBase: v })} />
        </Row>
        <Row label={`Letter spacing · ${config.theme.letterSpacing}`}>
          <Slider min={-1} max={3} step={0.1} value={[config.theme.letterSpacing]} onValueChange={([v]) => onPatchTheme({ letterSpacing: v })} />
        </Row>
      </PanelGroup>

      <PanelGroup title="Colors">
        <ColorPicker label="Card background" value={config.theme.surfaceBg} onChange={(v) => onPatchTheme({ surfaceBg: v })} />
        <ColorPicker label="Header text" value={config.theme.headerColor} onChange={(v) => onPatchTheme({ headerColor: v })} />
        <ColorPicker label="Year color" value={config.theme.yearColor} onChange={(v) => onPatchTheme({ yearColor: v })} />
        <ColorPicker label="Day numbers" value={config.theme.textColor} onChange={(v) => onPatchTheme({ textColor: v })} />
        <ColorPicker label="Day labels" value={config.theme.dayLabelColor} onChange={(v) => onPatchTheme({ dayLabelColor: v })} />
        <ColorPicker label="Weekend" value={config.theme.weekendColor} onChange={(v) => onPatchTheme({ weekendColor: v })} />
        <ColorPicker label="Adjacent days" value={config.theme.textColorMuted} onChange={(v) => onPatchTheme({ textColorMuted: v })} />
        <ColorPicker label="Today fill" value={config.theme.todayBg} onChange={(v) => onPatchTheme({ todayBg: v })} />
        <ColorPicker label="Today text" value={config.theme.todayColor} onChange={(v) => onPatchTheme({ todayColor: v })} />
        <ColorPicker label="Marked fill" value={config.theme.markedBg} onChange={(v) => onPatchTheme({ markedBg: v })} />
      </PanelGroup>

      <PanelGroup title="Shape & spacing">
        <Row label={`Card padding · ${config.theme.cardPadding}px`}>
          <Slider min={0} max={48} step={2} value={[config.theme.cardPadding]} onValueChange={([v]) => onPatchTheme({ cardPadding: v })} />
        </Row>
        <Row label={`Card radius · ${config.theme.surfaceRadius}px`}>
          <Slider min={0} max={40} step={1} value={[config.theme.surfaceRadius]} onValueChange={([v]) => onPatchTheme({ surfaceRadius: v })} />
        </Row>
        <Row label={`Cell radius · ${config.theme.cellRadius}px`}>
          <Slider min={0} max={999} step={1} value={[config.theme.cellRadius]} onValueChange={([v]) => onPatchTheme({ cellRadius: v })} />
        </Row>
        <Row label={`Cell gap · ${config.theme.cellGap}px`}>
          <Slider min={0} max={12} step={1} value={[config.theme.cellGap]} onValueChange={([v]) => onPatchTheme({ cellGap: v })} />
        </Row>
        <Row label={`Cell padding · ${config.theme.cellPaddingY}px`}>
          <Slider min={2} max={20} step={1} value={[config.theme.cellPaddingY]} onValueChange={([v]) => onPatchTheme({ cellPaddingY: v })} />
        </Row>
        <RowInline label="Cell borders">
          <Switch checked={config.theme.showCellBorders} onCheckedChange={(v) => onPatchTheme({ showCellBorders: v })} />
        </RowInline>
        {config.theme.showCellBorders && (
          <ColorPicker label="Border color" value={config.theme.cellBorderColor} onChange={(v) => onPatchTheme({ cellBorderColor: v })} />
        )}
      </PanelGroup>

      <PanelGroup title="Header">
        <RowInline label="Style">
          <Select value={config.theme.headerStyle} onValueChange={(v) => onPatchTheme({ headerStyle: v as Theme['headerStyle'] })}>
            <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="classic">Classic</SelectItem>
              <SelectItem value="large">Large stack</SelectItem>
              <SelectItem value="minimal">Minimal</SelectItem>
              <SelectItem value="badge">Badge</SelectItem>
              <SelectItem value="split">Split</SelectItem>
            </SelectContent>
          </Select>
        </RowInline>
        <RowInline label="Alignment">
          <ToggleGroup
            size="sm"
            type="single"
            value={config.theme.headerAlign}
            onValueChange={(v) => v && onPatchTheme({ headerAlign: v as Theme['headerAlign'] })}
          >
            <ToggleGroupItem value="left">L</ToggleGroupItem>
            <ToggleGroupItem value="center">C</ToggleGroupItem>
            <ToggleGroupItem value="right">R</ToggleGroupItem>
          </ToggleGroup>
        </RowInline>
        <RowInline label="Accent bar">
          <Switch checked={config.theme.headerAccentBar} onCheckedChange={(v) => onPatchTheme({ headerAccentBar: v })} />
        </RowInline>
      </PanelGroup>

      <PanelGroup title="Today indicator">
        <RowInline label="Style">
          <Select value={config.theme.todayStyle} onValueChange={(v) => onPatchTheme({ todayStyle: v as Theme['todayStyle'] })}>
            <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="fill">Filled</SelectItem>
              <SelectItem value="outline">Outline</SelectItem>
              <SelectItem value="underline">Underline</SelectItem>
              <SelectItem value="dot">Dot</SelectItem>
            </SelectContent>
          </Select>
        </RowInline>
      </PanelGroup>

      <PanelGroup title="Weekend">
        <RowInline label="Treatment">
          <Select value={config.theme.weekendStyle} onValueChange={(v) => onPatchTheme({ weekendStyle: v as Theme['weekendStyle'] })}>
            <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">Same as weekday</SelectItem>
              <SelectItem value="colored">Colored</SelectItem>
              <SelectItem value="muted">Muted</SelectItem>
            </SelectContent>
          </Select>
        </RowInline>
      </PanelGroup>

      <PanelGroup title="Page background">
        <RowInline label="Transparent">
          <Switch
            checked={config.pageBackgroundTransparent}
            onCheckedChange={(v) => onPatch({ pageBackgroundTransparent: v })}
          />
        </RowInline>
        {!config.pageBackgroundTransparent && (
          <ColorPicker label="Color" value={config.pageBackground} onChange={(v) => onPatch({ pageBackground: v })} />
        )}
      </PanelGroup>
    </div>
  )
}
