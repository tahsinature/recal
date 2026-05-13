import * as React from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './command'
import { cn } from '@/lib/utils'

export type ComboboxOption = {
  /** Stable value stored in state. */
  value: string
  /** Display label. */
  label: string
  /** Optional secondary line (e.g. native name or hint). */
  hint?: string
  /** Optional leading element (e.g. flag emoji, color swatch). */
  leading?: React.ReactNode
  /** Extra text included in fuzzy search (e.g. native name). */
  keywords?: string[]
  /** Optional custom node for the trigger label when this option is selected.
   *  Falls back to `label` if omitted. */
  triggerLabel?: React.ReactNode
}

type Props = {
  value: string | null | undefined
  onChange: (value: string) => void
  options: ComboboxOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  /** Trigger button style override. Default is a Select-style outlined trigger. */
  triggerClassName?: string
  /** Optional fully-custom trigger node (caller is responsible for spacing/styles). */
  trigger?: React.ReactNode
  /** Width of the popover. Defaults to matching the trigger width. */
  contentClassName?: string
  disabled?: boolean
  align?: 'start' | 'center' | 'end'
}

export function Combobox({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  emptyText = 'No matches.',
  triggerClassName,
  trigger,
  contentClassName,
  disabled,
  align = 'start',
}: Props) {
  const [open, setOpen] = React.useState(false)
  const selected = options.find((o) => o.value === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger ?? (
          <button
            type="button"
            disabled={disabled}
            className={cn(
              'flex h-8 w-full items-center justify-between rounded-md border bg-background px-3 py-1 text-xs shadow-sm transition-colors hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring disabled:cursor-not-allowed disabled:opacity-50',
              triggerClassName
            )}
          >
            <span className={cn('flex items-center gap-2 min-w-0 truncate', !selected && 'text-muted-foreground')}>
              {selected?.leading}
              <span className="truncate">{selected ? selected.triggerLabel ?? selected.label : placeholder}</span>
            </span>
            <ChevronsUpDown className="size-3 shrink-0 opacity-50" />
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent
        align={align}
        className={cn('p-0 w-[--radix-popover-trigger-width]', contentClassName)}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={`${option.label} ${option.hint ?? ''} ${(option.keywords ?? []).join(' ')}`}
                  onSelect={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                >
                  {option.leading}
                  <span className="flex-1 truncate">{option.label}</span>
                  {option.hint && (
                    <span className="text-[10px] text-muted-foreground/70 truncate">{option.hint}</span>
                  )}
                  <Check
                    className={cn(
                      'size-3.5 shrink-0',
                      option.value === value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
