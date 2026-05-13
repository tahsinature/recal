import { Download, Copy, FileImage, FileType2, FileCode2, Link2, Check } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Row, RowInline, PanelGroup } from './PanelGroup'
import { exportPng, copyPngToClipboard } from '@/components/export/pngExporter'
import { exportSvg } from '@/components/export/svgExporter'
import { exportPdf } from '@/components/export/pdfExporter'
import { exportHtmlSnippet } from '@/components/export/htmlExporter'
import { useCalendarConfig, useCalendarStore } from '@/hooks/useCalendarStore'

type Props = {
  getCanvasEl: () => HTMLElement | null
  copyShareUrl: () => Promise<string>
}

export function ExportPanel({ getCanvasEl, copyShareUrl }: Props) {
  const config = useCalendarConfig()
  const patch = useCalendarStore((s) => s.patch)
  const [scale, setScale] = useState(2)
  const [status, setStatus] = useState<string | null>(null)
  const [shareCopied, setShareCopied] = useState(false)

  async function withStatus<T>(label: string, fn: () => Promise<T>) {
    setStatus(label)
    try {
      await fn()
      setStatus('Done')
    } catch (err) {
      console.error(err)
      setStatus(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setTimeout(() => setStatus(null), 1800)
    }
  }

  function el() {
    const e = getCanvasEl()
    if (!e) throw new Error('Canvas not ready')
    return e
  }

  return (
    <div className="space-y-5">
      <PanelGroup title="Page background for export">
        <RowInline label="Transparent">
          <Switch checked={config.pageBackgroundTransparent} onCheckedChange={(v) => patch({ pageBackgroundTransparent: v })} />
        </RowInline>
      </PanelGroup>

      <PanelGroup title="PNG">
        <Row label={`Resolution · ${scale}×`}>
          <ToggleGroup
            size="sm"
            type="single"
            value={String(scale)}
            onValueChange={(v) => v && setScale(Number(v))}
            className="w-full grid grid-cols-4"
          >
            <ToggleGroupItem value="1">1×</ToggleGroupItem>
            <ToggleGroupItem value="2">2×</ToggleGroupItem>
            <ToggleGroupItem value="3">3×</ToggleGroupItem>
            <ToggleGroupItem value="4">4×</ToggleGroupItem>
          </ToggleGroup>
        </Row>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="default" onClick={() => withStatus('Exporting PNG…', () => exportPng(el(), { scale, transparent: config.pageBackgroundTransparent }))}>
            <Download />PNG
          </Button>
          <Button variant="outline" onClick={() => withStatus('Copying…', () => copyPngToClipboard(el(), { scale }))}>
            <Copy />Copy
          </Button>
        </div>
      </PanelGroup>

      <PanelGroup title="Vector & print">
        <div className="grid grid-cols-3 gap-2">
          <Button variant="outline" onClick={() => withStatus('Exporting SVG…', () => exportSvg(el()))}>
            <FileImage />SVG
          </Button>
          <Button variant="outline" onClick={() => withStatus('Exporting PDF…', () => exportPdf(el()))}>
            <FileType2 />PDF
          </Button>
          <Button variant="outline" onClick={() => withStatus('Exporting HTML…', async () => exportHtmlSnippet(el()))}>
            <FileCode2 />HTML
          </Button>
        </div>
      </PanelGroup>

      <PanelGroup title="Share">
        <Button
          variant="accent"
          className="w-full"
          onClick={async () => {
            await copyShareUrl()
            setShareCopied(true)
            setTimeout(() => setShareCopied(false), 1800)
          }}
        >
          {shareCopied ? <Check /> : <Link2 />}
          {shareCopied ? 'Link copied' : 'Copy shareable URL'}
        </Button>
        <p className="text-[11px] text-muted-foreground/80">
          The full calendar configuration is embedded in the URL. Anyone with the link sees the exact same calendar.
        </p>
      </PanelGroup>

      {status && (
        <div className="text-xs text-muted-foreground italic">{status}</div>
      )}
    </div>
  )
}
