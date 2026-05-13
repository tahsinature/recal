import { Bookmark, Trash2, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PanelGroup } from './PanelGroup'
import { useLocalPresets } from '@/hooks/useLocalPresets'
import { useCalendarConfig, useCalendarStore } from '@/hooks/useCalendarStore'

export function PresetsPanel() {
  const config = useCalendarConfig()
  const load = useCalendarStore((s) => s.load)
  const { presets, save, remove } = useLocalPresets()
  const [name, setName] = useState('')

  function savePreset() {
    const trimmed = name.trim() || `Preset ${presets.length + 1}`
    save(trimmed, config)
    setName('')
  }

  return (
    <div className="space-y-5">
      <PanelGroup title="Save current">
        <div className="flex items-center gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Preset name"
            className="text-xs"
            onKeyDown={(e) => e.key === 'Enter' && savePreset()}
          />
          <Button onClick={savePreset} size="sm"><Plus />Save</Button>
        </div>
      </PanelGroup>

      <PanelGroup title="My presets">
        {presets.length === 0 ? (
          <p className="text-xs text-muted-foreground/70 text-center py-4 border border-dashed rounded-md">
            No saved presets. Save your favorite configurations here.
          </p>
        ) : (
          <div className="space-y-1.5">
            {presets.map((p) => (
              <div key={p.id} className="group flex items-center justify-between rounded-md border bg-card px-2 py-1.5 transition hover:border-accent/40">
                <button
                  type="button"
                  onClick={() => load(p.config)}
                  className="flex items-center gap-2 text-xs font-medium text-left flex-1"
                >
                  <Bookmark className="size-3.5 text-muted-foreground" />
                  {p.name}
                </button>
                <Button variant="ghost" size="icon-sm" onClick={() => remove(p.id)}>
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </PanelGroup>
    </div>
  )
}
