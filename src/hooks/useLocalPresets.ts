import { useCallback, useEffect, useState } from 'react'
import type { CalendarConfig, SavedPreset } from '@/lib/types'

const KEY = 'recal:presets'

function load(): SavedPreset[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    return JSON.parse(raw) as SavedPreset[]
  } catch {
    return []
  }
}

export function useLocalPresets() {
  const [presets, setPresets] = useState<SavedPreset[]>(() => load())

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(presets))
    } catch {
      // ignore
    }
  }, [presets])

  const save = useCallback((name: string, config: CalendarConfig) => {
    const preset: SavedPreset = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      createdAt: Date.now(),
      config,
    }
    setPresets((prev) => [preset, ...prev])
    return preset
  }, [])

  const remove = useCallback((id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const rename = useCallback((id: string, name: string) => {
    setPresets((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)))
  }, [])

  return { presets, save, remove, rename }
}
