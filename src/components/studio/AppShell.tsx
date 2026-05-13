import { useCallback, useEffect, useRef, useState } from 'react'
import { Download, ChevronDown } from 'lucide-react'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Toolbar } from './Toolbar'
import { Sidebar } from './Sidebar'
import { Canvas } from './Canvas'
import { useCalendarStore, useCalendarConfig, defaultConfig } from '@/hooks/useCalendarStore'
import { useCalendarHistory } from '@/hooks/useCalendarHistory'
import { useUrlShare } from '@/hooks/useUrlShare'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { consumeLaunch } from '@/hooks/useStudioLaunch'
import type { Route } from '@/hooks/useRoute'
import { THEMES } from '@/lib/themes'
import { exportPng } from '@/components/export/pngExporter'
import { PngExportMenu } from '@/components/export/PngExportMenu'
import { ensureFontLoaded } from '@/lib/fonts'

type ShellProps = {
  onNavigate: (r: Route) => void
}

export function AppShell({ onNavigate }: ShellProps) {
  const config = useCalendarConfig()
  const setTheme = useCalendarStore((s) => s.setTheme)
  const patch = useCalendarStore((s) => s.patch)
  const load = useCalendarStore((s) => s.load)
  const { undo, redo, canUndo, canRedo } = useCalendarHistory()
  // Kept for the legacy "Copy shareable URL" button in the sidebar Export panel.
  const { copyShareUrl } = useUrlShare(config)

  const canvasRef = useRef<HTMLDivElement>(null)
  const getCanvasEl = useCallback(() => canvasRef.current, [])
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Apply a one-shot launch handoff (e.g. theme selected on Home).
  useEffect(() => {
    const launch = consumeLaunch()
    if (launch?.themeId) {
      ensureFontLoaded(THEMES.find((t) => t.id === launch.themeId)?.fontFamily ?? 'Inter')
      setTheme(launch.themeId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function surprise() {
    // Theme-only shuffle — preserves months, layout, and everything else.
    const t = THEMES[Math.floor(Math.random() * THEMES.length)]
    ensureFontLoaded(t.fontFamily)
    setTheme(t.id)
  }

  function quickExportPng() {
    const el = canvasRef.current
    if (!el) return
    exportPng(el, { scale: 2, transparent: config.pageBackgroundTransparent })
  }

  function stepMonth(delta: number) {
    // Shift every selected month by delta — preserves spacing between picks.
    const shifted = config.months.map((mref) => {
      let m = mref.month + delta
      let y = mref.year
      while (m < 0) { m += 12; y -= 1 }
      while (m > 11) { m -= 12; y += 1 }
      return { year: y, month: m }
    })
    patch({ months: shifted })
  }

  useKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo,
    onPrevMonth: () => stepMonth(-1),
    onNextMonth: () => stepMonth(1),
    onExport: quickExportPng,
  })

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex h-full min-h-svh flex-col">
        <Toolbar
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
          onSurprise={surprise}
          onReset={() => load(defaultConfig)}
          onNavigate={onNavigate}
          onOpenSidebar={() => setSidebarOpen(true)}
          exportMenu={
            <PngExportMenu
              getEl={getCanvasEl}
              scale={2}
              transparent={config.pageBackgroundTransparent}
              align="end"
              trigger={
                <Button variant="default" size="sm">
                  <Download />
                  Export PNG
                  <ChevronDown className="size-3 opacity-70" />
                </Button>
              }
            />
          }
        />
        <div className="flex flex-1 overflow-hidden">
          <main className="flex-1 overflow-hidden">
            <Canvas ref={canvasRef} config={config} />
          </main>
          {/* Desktop: inline sidebar */}
          <Sidebar
            getCanvasEl={getCanvasEl}
            copyShareUrl={copyShareUrl}
            className="hidden md:flex"
          />
        </div>

        {/* Mobile: sidebar in a slide-in sheet */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="right" className="w-[340px] max-w-[85vw] p-0">
            <Sidebar getCanvasEl={getCanvasEl} copyShareUrl={copyShareUrl} className="border-l-0 h-full" />
          </SheetContent>
        </Sheet>
      </div>
    </TooltipProvider>
  )
}
