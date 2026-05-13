import {
  Undo2,
  Redo2,
  Shuffle,
  RotateCcw,
  Moon,
  Sun,
  Home,
  Wrench,
  SlidersHorizontal,
  MoreHorizontal,
  Share2,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Logo } from '@/components/Logo'
import { ShareDialog } from './ShareDialog'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { Route } from '@/hooks/useRoute'

type Props = {
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  onSurprise: () => void
  onReset: () => void
  exportMenu: React.ReactNode
  onNavigate: (r: Route) => void
  onOpenSidebar: () => void
}

export function Toolbar({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSurprise,
  onReset,
  exportMenu,
  onNavigate,
  onOpenSidebar,
}: Props) {
  const { dark, toggle: toggleTheme } = useThemeMode()
  const [shareOpen, setShareOpen] = useState(false)

  return (
    <header className="flex h-12 items-center justify-between border-b bg-card px-2 sm:px-3">
      <div className="flex items-center gap-1 sm:gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 font-display text-lg leading-none tracking-tight"
        >
          <Logo size={22} className="text-foreground" />
          <span className="hidden sm:inline font-semibold">Recal</span>
          <span className="hidden md:inline text-[10px] uppercase tracking-widest text-muted-foreground/70 ml-1">Studio</span>
        </button>
        <Separator orientation="vertical" className="hidden sm:block h-5" />
        {/* Home / Tools nav — desktop only; mobile uses the overflow menu */}
        <div className="hidden md:flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm" onClick={() => onNavigate('home')}><Home /></Button>
            </TooltipTrigger>
            <TooltipContent>Home</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm" onClick={() => onNavigate('tools')}><Wrench /></Button>
            </TooltipTrigger>
            <TooltipContent>Tools</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {/* Desktop-only inline actions */}
        <div className="hidden md:flex items-center gap-1">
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
          <ShareDialog />
        </div>

        {/* Mobile sidebar trigger */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon-sm" className="md:hidden" onClick={onOpenSidebar} aria-label="Customize">
              <SlidersHorizontal />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Customize</TooltipContent>
        </Tooltip>

        {exportMenu}

        {/* Theme toggle — always visible */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={toggleTheme}>
              {dark ? <Sun /> : <Moon />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>Toggle UI theme</TooltipContent>
        </Tooltip>

        {/* Mobile-only overflow menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="More">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[180px]">
            <DropdownMenuItem onClick={() => onNavigate('home')}><Home className="size-3.5" /><span className="text-xs">Home</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigate('tools')}><Wrench className="size-3.5" /><span className="text-xs">Tools</span></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled={!canUndo} onClick={onUndo}><Undo2 className="size-3.5" /><span className="text-xs">Undo</span></DropdownMenuItem>
            <DropdownMenuItem disabled={!canRedo} onClick={onRedo}><Redo2 className="size-3.5" /><span className="text-xs">Redo</span></DropdownMenuItem>
            <DropdownMenuItem onClick={onSurprise}><Shuffle className="size-3.5" /><span className="text-xs">Surprise me</span></DropdownMenuItem>
            <DropdownMenuItem onClick={onReset}><RotateCcw className="size-3.5" /><span className="text-xs">Reset</span></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setShareOpen(true)}><Share2 className="size-3.5" /><span className="text-xs">Share…</span></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Mobile ShareDialog instance (controlled by the overflow menu) */}
        <ShareDialog open={shareOpen} onOpenChange={setShareOpen} hideTrigger />
      </div>
    </header>
  )
}
