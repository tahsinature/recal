import { toPng, toBlob } from 'html-to-image'

export async function exportPng(el: HTMLElement, opts: { scale?: number; transparent?: boolean; filename?: string } = {}) {
  const scale = opts.scale ?? 2
  const dataUrl = await toPng(el, {
    pixelRatio: scale,
    cacheBust: true,
    backgroundColor: opts.transparent ? undefined : undefined,
    style: { transform: 'none' },
  })
  download(dataUrl, opts.filename ?? `recal-${Date.now()}.png`)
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
