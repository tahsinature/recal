import { toPng, toBlob } from 'html-to-image'

type Opts = { scale?: number; transparent?: boolean; filename?: string }

export async function exportPng(el: HTMLElement, opts: Opts = {}) {
  const scale = opts.scale ?? 2
  const dataUrl = await toPng(el, {
    pixelRatio: scale,
    cacheBust: true,
    style: { transform: 'none' },
  })
  download(dataUrl, opts.filename ?? `recal-${Date.now()}.png`)
}

/** Render the element to a PNG and open it in a new browser tab (preview-style). */
export async function openPngInTab(el: HTMLElement, opts: Opts = {}) {
  const scale = opts.scale ?? 2
  const blob = await toBlob(el, { pixelRatio: scale, cacheBust: true })
  if (!blob) throw new Error('Failed to render image')
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
  // Give the new tab time to load the URL before we revoke it.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export async function copyPngToClipboard(el: HTMLElement, opts: { scale?: number } = {}) {
  const scale = opts.scale ?? 2
  const blob = await toBlob(el, { pixelRatio: scale, cacheBust: true })
  if (!blob) throw new Error('Failed to render image')
  if (!navigator.clipboard?.write) {
    throw new Error('Clipboard image write is unsupported in this browser')
  }
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
}

function download(href: string, filename: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}
