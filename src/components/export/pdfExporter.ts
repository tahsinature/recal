import { toPng } from 'html-to-image'
import jsPDF from 'jspdf'

type Opts = {
  filename?: string
  orientation?: 'p' | 'l'
  format?: 'a4' | 'letter'
  marginMm?: number
}

export async function exportPdf(el: HTMLElement, opts: Opts = {}) {
  const dataUrl = await toPng(el, { pixelRatio: 3, cacheBust: true })
  const img = await loadImage(dataUrl)

  const pdf = new jsPDF({
    orientation: opts.orientation ?? (img.width > img.height ? 'l' : 'p'),
    unit: 'mm',
    format: opts.format ?? 'a4',
  })

  const pageW = pdf.internal.pageSize.getWidth()
  const pageH = pdf.internal.pageSize.getHeight()
  const margin = opts.marginMm ?? 12
  const availW = pageW - margin * 2
  const availH = pageH - margin * 2

  const aspect = img.width / img.height
  let renderW = availW
  let renderH = renderW / aspect
  if (renderH > availH) {
    renderH = availH
    renderW = renderH * aspect
  }
  const x = (pageW - renderW) / 2
  const y = (pageH - renderH) / 2

  pdf.addImage(dataUrl, 'PNG', x, y, renderW, renderH)
  pdf.save(opts.filename ?? `recal-${Date.now()}.pdf`)
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}
