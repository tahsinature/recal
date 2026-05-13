import * as React from 'react'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Input } from './input'
import { cn } from '@/lib/utils'

type Props = {
  value: string
  onChange: (v: string) => void
  className?: string
  label?: string
  allowAlpha?: boolean
}

const SWATCHES = [
  '#000000', '#1f1f1f', '#3a3a3a', '#737373', '#a3a3a3', '#d4d4d4', '#f5f5f5', '#ffffff',
  '#fef3c7', '#fde68a', '#fcd34d', '#f59e0b', '#d97706', '#b45309',
  '#fee2e2', '#fecaca', '#f87171', '#ef4444', '#dc2626', '#991b1b',
  '#dcfce7', '#bbf7d0', '#86efac', '#22c55e', '#16a34a', '#166534',
  '#dbeafe', '#bfdbfe', '#93c5fd', '#3b82f6', '#2563eb', '#1d4ed8',
  '#ede9fe', '#ddd6fe', '#c4b5fd', '#a78bfa', '#8b5cf6', '#6d28d9',
  '#fce7f3', '#fbcfe8', '#f9a8d4', '#ec4899', '#db2777', '#9d174d',
  '#cffafe', '#a5f3fc', '#67e8f9', '#06b6d4', '#0891b2', '#155e75',
]

export function ColorPicker({ value, onChange, className, label, allowAlpha = true }: Props) {
  const [open, setOpen] = React.useState(false)

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {label && <span className="text-xs font-medium text-muted-foreground flex-1">{label}</span>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="size-7 rounded-md border shadow-sm transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            style={{
              background:
                value === 'transparent'
                  ? 'repeating-conic-gradient(#d4d4d4 0 25%, #fff 0 50%) 50% / 8px 8px'
                  : value,
            }}
            aria-label={label ?? 'Pick color'}
          />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64 space-y-3">
          <div className="grid grid-cols-8 gap-1">
            {SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange(c)}
                style={{ background: c }}
                className={cn(
                  'size-6 rounded border transition-transform hover:scale-110',
                  value.toLowerCase() === c.toLowerCase() && 'ring-2 ring-accent ring-offset-1 ring-offset-popover'
                )}
              />
            ))}
          </div>
          <input
            type="color"
            value={value.startsWith('#') ? value : '#000000'}
            onChange={(e) => onChange(e.target.value)}
            className="h-9 w-full cursor-pointer rounded-md border bg-background"
          />
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="#000000 or rgba(...)"
            className="font-mono text-xs"
          />
          {allowAlpha && (
            <button
              type="button"
              onClick={() => onChange('transparent')}
              className="text-xs text-muted-foreground hover:text-foreground underline w-full text-left"
            >
              Set transparent
            </button>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}
