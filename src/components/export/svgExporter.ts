import { toSvg } from 'html-to-image'

export async function exportSvg(el: HTMLElement, opts: { filename?: string } = {}) {
  const dataUrl = await toSvg(el, { cacheBust: true })
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = opts.filename ?? `recal-${Date.now()}.svg`
  document.body.appendChild(a)
  a.click()
  a.remove()
}
