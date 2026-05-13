import { Download, ExternalLink } from 'lucide-react'
import { exportPng, openPngInTab } from './pngExporter'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type Props = {
  /** Returns the element to render — looked up on click so refs are fresh. */
  getEl: () => HTMLElement | null
  /** The trigger button — wrapped via Radix asChild so callers control its style. */
  trigger: React.ReactNode
  scale?: number
  filename?: string
  transparent?: boolean
  align?: 'start' | 'center' | 'end'
}

/**
 * Shared PNG export trigger: opens a small menu with "Download" and
 * "Open in new tab". Used on the Home hero and in the Studio toolbar.
 */
export function PngExportMenu({
  getEl,
  trigger,
  scale = 2,
  filename,
  transparent,
  align = 'start',
}: Props) {
  async function handleDownload() {
    const el = getEl()
    if (!el) return
    await exportPng(el, { scale, filename, transparent })
  }

  async function handleOpenInTab() {
    const el = getEl()
    if (!el) return
    await openPngInTab(el, { scale, filename, transparent })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-[180px]">
        <DropdownMenuItem onClick={handleDownload}>
          <Download className="size-3.5" />
          <span className="text-xs">Download</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleOpenInTab}>
          <ExternalLink className="size-3.5" />
          <span className="text-xs">Open in new tab</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
