import { Bookmark, Trash2, Plus } from 'lucide-react'
import { useState } from 'react'
import type { CalendarConfig, SavedPreset } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PanelGroup } from './PanelGroup'

type Props = {
  config: CalendarConfig
  presets: SavedPreset[]
  onSave: (name: string, config: CalendarConfig) => void
  onLoad: (config: CalendarConfig) => void
  onRemove: (id: string) => void
}

export function PresetsPanel({ config, presets, onSave, onLoad, onRemove }: Props) {
  const [name, setName] = useState('')

  function save() {
    const trimmed = name.trim() || `Preset ${presets.length + 1}`
    onSave(trimmed, config)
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
            onKeyDown={(e) => e.key === 'Enter' && save()}
          />
          <Button onClick={save} size="sm"><Plus />Save</Button>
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
                  onClick={() => onLoad(p.config)}
                  className="flex items-center gap-2 text-xs font-medium text-left flex-1"
                >
                  <Bookmark className="size-3.5 text-muted-foreground" />
                  {p.name}
                </button>
                <Button variant="ghost" size="icon-sm" onClick={() => onRemove(p.id)}>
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
