import { useCallback, useEffect, useRef } from 'react'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toolbar } from './Toolbar'
import { Sidebar } from './Sidebar'
import { Canvas } from './Canvas'
import { useCalendarStore, defaultConfig } from '@/hooks/useCalendarStore'
import { useUrlShare } from '@/hooks/useUrlShare'
import { useLocalPresets } from '@/hooks/useLocalPresets'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { consumeLaunch } from '@/hooks/useStudioLaunch'
import type { Route } from '@/hooks/useRoute'
import { THEMES } from '@/lib/themes'
import { exportPng } from '@/components/export/pngExporter'
import { ensureFontLoaded } from '@/lib/fonts'

type ShellProps = {
  onNavigate: (r: Route) => void
}

export function AppShell({ onNavigate }: ShellProps) {
  const { config, dispatch, undo, redo, canUndo, canRedo } = useCalendarStore()
  const { copyShareUrl } = useUrlShare(config)
  const { presets, save: savePreset, remove: removePreset } = useLocalPresets()

  const canvasRef = useRef<HTMLDivElement>(null)
  const getCanvasEl = useCallback(() => canvasRef.current, [])

  // Apply a one-shot launch handoff (e.g. theme selected on Home)
  useEffect(() => {
    const launch = consumeLaunch()
    if (launch?.themeId) {
      ensureFontLoaded(THEMES.find((t) => t.id === launch.themeId)?.fontFamily ?? 'Inter')
      dispatch({ type: 'set-theme', id: launch.themeId })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function surprise() {
    const t = THEMES[Math.floor(Math.random() * THEMES.length)]
    ensureFontLoaded(t.fontFamily)
    const arrangements = ['row', 'grid', 'column'] as const
    dispatch({ type: 'set-theme', id: t.id })
    dispatch({
      type: 'patch',
      patch: {
        arrangement: arrangements[Math.floor(Math.random() * arrangements.length)],
        monthCount: [1, 2, 3, 4, 6][Math.floor(Math.random() * 5)],
        gridColumns: [2, 3, 4][Math.floor(Math.random() * 3)],
      },
    })
  }

  function quickExportPng() {
    const el = canvasRef.current
    if (!el) return
    exportPng(el, { scale: 2, transparent: config.pageBackgroundTransparent })
  }

  function stepMonth(delta: number) {
    let m = config.startMonth + delta
    let y = config.startYear
    while (m < 0) { m += 12; y -= 1 }
    while (m > 11) { m -= 12; y += 1 }
    dispatch({ type: 'patch', patch: { startMonth: m, startYear: y } })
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
        onReset={() => dispatch({ type: 'load', config: defaultConfig })}
        onCopyUrl={copyShareUrl}
        onQuickExport={quickExportPng}
        onNavigate={onNavigate}
      />
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-hidden">
          <Canvas ref={canvasRef} config={config} />
        </main>
        <Sidebar
          config={config}
          onPatch={(p) => dispatch({ type: 'patch', patch: p })}
          onSetTheme={(id) => dispatch({ type: 'set-theme', id })}
          onPatchTheme={(patch) => dispatch({ type: 'patch-theme', patch })}
          onAddMark={(m) => dispatch({ type: 'add-mark', mark: m })}
          onUpdateMark={(id, patch) => dispatch({ type: 'update-mark', id, patch })}
          onRemoveMark={(id) => dispatch({ type: 'remove-mark', id })}
          onLoadConfig={(c) => dispatch({ type: 'load', config: c })}
          presets={presets}
          onSavePreset={savePreset}
          onRemovePreset={removePreset}
          getCanvasEl={getCanvasEl}
          copyShareUrl={copyShareUrl}
        />
      </div>
    </div>
    </TooltipProvider>
  )
}
