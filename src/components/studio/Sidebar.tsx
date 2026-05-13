import { Layout, Palette, Eye, CalendarHeart, Download, Bookmark } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { CalendarConfig, MarkedDate, SavedPreset, Theme } from '@/lib/types'
import { LayoutPanel } from '@/components/panels/LayoutPanel'
import { StylePanel } from '@/components/panels/StylePanel'
import { DisplayPanel } from '@/components/panels/DisplayPanel'
import { MarksPanel } from '@/components/panels/MarksPanel'
import { ExportPanel } from '@/components/panels/ExportPanel'
import { PresetsPanel } from '@/components/panels/PresetsPanel'

type Props = {
  config: CalendarConfig
  onPatch: (patch: Partial<CalendarConfig>) => void
  onSetTheme: (id: string) => void
  onPatchTheme: (patch: Partial<Theme>) => void
  onAddMark: (m: MarkedDate) => void
  onUpdateMark: (id: string, patch: Partial<MarkedDate>) => void
  onRemoveMark: (id: string) => void
  onLoadConfig: (c: CalendarConfig) => void
  presets: SavedPreset[]
  onSavePreset: (name: string, c: CalendarConfig) => void
  onRemovePreset: (id: string) => void
  getCanvasEl: () => HTMLElement | null
  copyShareUrl: () => Promise<string>
}

const TABS = [
  { id: 'layout', icon: Layout, label: 'Layout' },
  { id: 'style', icon: Palette, label: 'Style' },
  { id: 'display', icon: Eye, label: 'Display' },
  { id: 'marks', icon: CalendarHeart, label: 'Marks' },
  { id: 'export', icon: Download, label: 'Export' },
  { id: 'presets', icon: Bookmark, label: 'Presets' },
] as const

export function Sidebar(props: Props) {
  return (
    <aside className="flex w-[340px] shrink-0 flex-col border-l bg-card">
      <Tabs defaultValue="layout" className="flex flex-1 flex-col overflow-hidden">
          <TabsList className="m-2 grid grid-cols-6 rounded-lg">
            {TABS.map((t) => (
              <Tooltip key={t.id}>
                <TooltipTrigger asChild>
                  <TabsTrigger value={t.id} className="px-0 py-2">
                    <t.icon className="size-4" />
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>{t.label}</TooltipContent>
              </Tooltip>
            ))}
          </TabsList>

          <ScrollArea className="flex-1 scrollbar-thin">
            <div className="p-4">
              <TabsContent value="layout" className="mt-0"><LayoutPanel config={props.config} onPatch={props.onPatch} /></TabsContent>
              <TabsContent value="style" className="mt-0">
                <StylePanel config={props.config} onSetTheme={props.onSetTheme} onPatchTheme={props.onPatchTheme} onPatch={props.onPatch} />
              </TabsContent>
              <TabsContent value="display" className="mt-0"><DisplayPanel config={props.config} onPatch={props.onPatch} /></TabsContent>
              <TabsContent value="marks" className="mt-0">
                <MarksPanel
                  config={props.config}
                  onPatch={props.onPatch}
                  onAddMark={props.onAddMark}
                  onUpdateMark={props.onUpdateMark}
                  onRemoveMark={props.onRemoveMark}
                />
              </TabsContent>
              <TabsContent value="export" className="mt-0">
                <ExportPanel
                  config={props.config}
                  onPatch={props.onPatch}
                  getCanvasEl={props.getCanvasEl}
                  copyShareUrl={props.copyShareUrl}
                />
              </TabsContent>
              <TabsContent value="presets" className="mt-0">
                <PresetsPanel
                  config={props.config}
                  presets={props.presets}
                  onSave={props.onSavePreset}
                  onLoad={props.onLoadConfig}
                  onRemove={props.onRemovePreset}
                />
              </TabsContent>
            </div>
          </ScrollArea>
      </Tabs>
    </aside>
  )
}
