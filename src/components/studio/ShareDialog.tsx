import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, Link2, Upload, Share2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { useCalendarConfig, useCalendarStore, mergeConfig, defaultConfig } from '@/hooks/useCalendarStore'
import { useUrlShare } from '@/hooks/useUrlShare'

type ShareDialogProps = {
  /** When provided, the dialog is fully controlled. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Suppress the default Share trigger button — useful when controlling from outside. */
  hideTrigger?: boolean
}

export function ShareDialog({ open: controlledOpen, onOpenChange, hideTrigger }: ShareDialogProps = {}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = (v: boolean) => {
    if (!isControlled) setUncontrolledOpen(v)
    onOpenChange?.(v)
  }

  const config = useCalendarConfig()
  const load = useCalendarStore((s) => s.load)
  const { buildUrl } = useUrlShare(config)

  const json = JSON.stringify(config, null, 2)
  const url = open ? buildUrl() : ''

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Share2 />Share
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Share this calendar</DialogTitle>
          <DialogDescription>
            Send a link, or copy/import the raw configuration as JSON.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="link">
          <TabsList>
            <TabsTrigger value="link"><Link2 className="size-3.5 mr-1" />Link</TabsTrigger>
            <TabsTrigger value="json">JSON</TabsTrigger>
            <TabsTrigger value="import">Import</TabsTrigger>
          </TabsList>

          <TabsContent value="link" className="space-y-3">
            <p className="text-xs text-muted-foreground">
              The full config is encoded in the URL. Anyone with the link sees the exact same calendar.
            </p>
            <LinkPane url={url} />
          </TabsContent>

          <TabsContent value="json" className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Copy this JSON to share over Slack, email, or commit it alongside a document. Anyone can paste it back via the <strong>Import</strong> tab.
            </p>
            <JsonPane json={json} />
          </TabsContent>

          <TabsContent value="import" className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Paste a Recal JSON config below, or drop a <code className="text-[10px]">.json</code> file. We'll merge it safely with defaults, so older versions still load.
            </p>
            <ImportPane
              onLoad={(c) => {
                load(c)
                setOpen(false)
              }}
            />
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function LinkPane({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore
    }
  }
  return (
    <div className="flex items-center gap-2">
      <Input value={url} readOnly className="text-xs font-mono" />
      <Button size="sm" onClick={copy} className="shrink-0">
        {copied ? <Check /> : <Copy />}
        {copied ? 'Copied' : 'Copy'}
      </Button>
    </div>
  )
}

function JsonPane({ json }: { json: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(json)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore
    }
  }

  function download() {
    const blob = new Blob([json], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `recal-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 0)
  }

  return (
    <div className="space-y-2">
      <pre className="max-h-72 overflow-auto rounded-md border bg-muted/40 p-3 text-[11px] leading-relaxed font-mono whitespace-pre">
        {json}
      </pre>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={download}>
          <Download />Download .json
        </Button>
        <Button size="sm" onClick={copy}>
          {copied ? <Check /> : <Copy />}
          {copied ? 'Copied' : 'Copy JSON'}
        </Button>
      </div>
    </div>
  )
}

function ImportPane({ onLoad }: { onLoad: (c: ReturnType<typeof mergeConfig>) => void }) {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  function tryLoad(raw: string) {
    setError(null)
    try {
      const parsed = JSON.parse(raw)
      if (typeof parsed !== 'object' || parsed === null) {
        throw new Error('JSON must be an object.')
      }
      onLoad(mergeConfig(defaultConfig, parsed))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not parse JSON.')
    }
  }

  function onFiles(files: FileList | null) {
    if (!files?.length) return
    const file = files[0]
    if (!file.name.endsWith('.json') && file.type !== 'application/json') {
      setError('Please drop a .json file.')
      return
    }
    file.text().then(tryLoad).catch((e) => setError(String(e)))
  }

  // Reset on unmount in case the dialog re-opens
  useEffect(() => {
    return () => {
      setText('')
      setError(null)
    }
  }, [])

  return (
    <div className="space-y-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='{ "themeId": "noir", "months": [{ "year": 2026, "month": 0 }], ... }'
        rows={8}
        className="w-full rounded-md border bg-background p-3 text-[11px] font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring/50"
      />
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          onFiles(e.dataTransfer.files)
        }}
        className={
          'rounded-md border border-dashed py-3 text-center text-xs transition-colors ' +
          (dragOver ? 'bg-accent/10 border-accent text-foreground' : 'text-muted-foreground')
        }
      >
        Drop a .json file here, or{' '}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="text-foreground underline underline-offset-2"
        >
          browse
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => onFiles(e.target.files)}
        />
      </div>
      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={() => setText('')}>Clear</Button>
        <Button size="sm" onClick={() => tryLoad(text)} disabled={!text.trim()}>
          <Upload />Import
        </Button>
      </div>
    </div>
  )
}
