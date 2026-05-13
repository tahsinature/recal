import { useState } from 'react'
import { Layout, Palette, Eye, CalendarHeart, Download, Bookmark } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { LayoutPanel } from '@/components/panels/LayoutPanel'
import { StylePanel } from '@/components/panels/StylePanel'
import { DisplayPanel } from '@/components/panels/DisplayPanel'
import { MarksPanel } from '@/components/panels/MarksPanel'
import { ExportPanel } from '@/components/panels/ExportPanel'
import { PresetsPanel } from '@/components/panels/PresetsPanel'

type Props = {
  getCanvasEl: () => HTMLElement | null
  copyShareUrl: () => Promise<string>
  className?: string
}

const TABS = [
  { id: 'layout', icon: Layout, label: 'Layout' },
  { id: 'style', icon: Palette, label: 'Style' },
  { id: 'display', icon: Eye, label: 'Display' },
  { id: 'marks', icon: CalendarHeart, label: 'Marks' },
  { id: 'export', icon: Download, label: 'Export' },
  { id: 'presets', icon: Bookmark, label: 'Presets' },
] as const

export function Sidebar({ getCanvasEl, copyShareUrl, className }: Props) {
  const [tab, setTab] = useState<string>('layout')

  return (
    <aside className={cn('flex w-full shrink-0 flex-col border-l bg-card md:w-[340px]', className)}>
      <Tabs value={tab} onValueChange={setTab} className="flex flex-1 flex-col overflow-hidden">
        <TabsList className="m-2 grid grid-cols-6 rounded-lg">
          {TABS.map((t) => {
            const isActive = tab === t.id
            return (
              <Tooltip key={t.id}>
                <TooltipTrigger asChild>
                  <TabsTrigger
                    value={t.id}
                    className="px-0 py-2"
                    // Inline styles win over every CSS class. Period.
                    style={
                      isActive
                        ? {
                            backgroundColor: 'var(--color-foreground)',
                            color: 'var(--color-background)',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.12), 0 2px 4px -2px rgb(0 0 0 / 0.08)',
                          }
                        : undefined
                    }
                  >
                    <t.icon className="size-4" />
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>{t.label}</TooltipContent>
              </Tooltip>
            )
          })}
        </TabsList>

        <ScrollArea className="flex-1 scrollbar-thin">
          <div className="p-4">
            <TabsContent value="layout" className="mt-0"><LayoutPanel /></TabsContent>
            <TabsContent value="style" className="mt-0"><StylePanel /></TabsContent>
            <TabsContent value="display" className="mt-0"><DisplayPanel /></TabsContent>
            <TabsContent value="marks" className="mt-0"><MarksPanel /></TabsContent>
            <TabsContent value="export" className="mt-0">
              <ExportPanel getCanvasEl={getCanvasEl} copyShareUrl={copyShareUrl} />
            </TabsContent>
            <TabsContent value="presets" className="mt-0"><PresetsPanel /></TabsContent>
          </div>
        </ScrollArea>
      </Tabs>
    </aside>
  )
}
