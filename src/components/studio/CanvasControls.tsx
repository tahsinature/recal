import { Plus, Minus, Maximize2, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

type Props = {
  scale: number
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
  onReset: () => void
}

export function CanvasControls({ scale, onZoomIn, onZoomOut, onFit, onReset }: Props) {
  return (
    <div className="pointer-events-auto absolute bottom-4 right-4 z-10 flex items-center gap-0.5 rounded-lg border bg-card/95 p-1 shadow-md backdrop-blur">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon-sm" onClick={onZoomOut}><Minus /></Button>
        </TooltipTrigger>
        <TooltipContent>Zoom out · −</TooltipContent>
      </Tooltip>
      <button
        type="button"
        onClick={onReset}
        className="min-w-[3.25rem] rounded px-1.5 py-1 text-xs font-medium tabular-nums hover:bg-muted transition"
      >
        {Math.round(scale * 100)}%
      </button>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon-sm" onClick={onZoomIn}><Plus /></Button>
        </TooltipTrigger>
        <TooltipContent>Zoom in · =</TooltipContent>
      </Tooltip>
      <div className="mx-1 h-5 w-px bg-border" />
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon-sm" onClick={onFit}><Maximize2 /></Button>
        </TooltipTrigger>
        <TooltipContent>Fit to view · F</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon-sm" onClick={onReset}><Square /></Button>
        </TooltipTrigger>
        <TooltipContent>Reset to 100% · 0</TooltipContent>
      </Tooltip>
    </div>
  )
}
