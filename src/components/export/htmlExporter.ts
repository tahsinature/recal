export function exportHtmlSnippet(el: HTMLElement, opts: { filename?: string; fontHref?: string } = {}) {
  const cloned = el.cloneNode(true) as HTMLElement
  // Inline all computed styles so the snippet renders standalone.
  inlineStyles(el, cloned)
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Calendar — Recal</title>
${opts.fontHref ? `<link rel="stylesheet" href="${opts.fontHref}" />` : ''}
<style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f1f1f1;}</style>
</head>
<body>
${cloned.outerHTML}
</body>
</html>`
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = opts.filename ?? `recal-${Date.now()}.html`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(a.href)
}

function inlineStyles(source: HTMLElement, target: HTMLElement) {
  const sChildren = Array.from(source.querySelectorAll<HTMLElement>('*'))
  const tChildren = Array.from(target.querySelectorAll<HTMLElement>('*'))
  // Inline root
  copyComputedStyle(source, target)
  for (let i = 0; i < sChildren.length; i++) {
    copyComputedStyle(sChildren[i], tChildren[i])
  }
}

function copyComputedStyle(from: HTMLElement, to: HTMLElement) {
  const cs = window.getComputedStyle(from)
  let cssText = ''
  for (let i = 0; i < cs.length; i++) {
    const prop = cs.item(i)
    cssText += `${prop}:${cs.getPropertyValue(prop)};`
  }
  to.setAttribute('style', cssText)
}
