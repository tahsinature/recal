import { Undo2, Redo2, Shuffle, RotateCcw, Download, Link2, Moon, Sun, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

type Props = {
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  onSurprise: () => void
  onReset: () => void
  onCopyUrl: () => Promise<string>
  onQuickExport: () => void
}

export function Toolbar({ canUndo, canRedo, onUndo, onRedo, onSurprise, onReset, onCopyUrl, onQuickExport }: Props) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [copied, setCopied] = useState(false)

  function toggleTheme() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
  }

  return (
    <header className="flex h-12 items-center justify-between border-b bg-card px-3">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 font-display text-lg leading-none tracking-tight">
          <span
            aria-hidden
            className="inline-flex size-6 items-center justify-center rounded-md bg-foreground text-background text-[10px] font-bold"
          >
            R
          </span>
          <span className="font-semibold">Recal</span>
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground/70 ml-1">Studio</span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" disabled={!canUndo} onClick={onUndo}><Undo2 /></Button>
          </TooltipTrigger>
          <TooltipContent>Undo · ⌘Z</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" disabled={!canRedo} onClick={onRedo}><Redo2 /></Button>
          </TooltipTrigger>
          <TooltipContent>Redo · ⌘⇧Z</TooltipContent>
        </Tooltip>
        <Separator orientation="vertical" className="mx-1 h-5" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onSurprise}><Shuffle /></Button>
          </TooltipTrigger>
          <TooltipContent>Surprise me</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onReset}><RotateCcw /></Button>
          </TooltipTrigger>
          <TooltipContent>Reset to defaults</TooltipContent>
        </Tooltip>
        <Separator orientation="vertical" className="mx-1 h-5" />
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await onCopyUrl()
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
        >
          <Link2 />
          {copied ? 'Copied' : 'Share link'}
        </Button>
        <Button variant="default" size="sm" onClick={onQuickExport}>
          <Download />Export PNG
        </Button>
        <Separator orientation="vertical" className="mx-1 h-5" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={toggleTheme}>
              {dark ? <Sun /> : <Moon />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>Toggle UI theme</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" disabled>
              <Sparkles />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Made with ♥</TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}
