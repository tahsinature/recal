export type FontDef = {
  name: string
  stack: string
  googleFontName?: string
  weights: number[]
  category: 'sans' | 'serif' | 'mono' | 'display'
}

export const FONTS: FontDef[] = [
  { name: 'Inter', stack: '"Inter", ui-sans-serif, system-ui, sans-serif', googleFontName: 'Inter', weights: [400, 500, 600, 700, 800], category: 'sans' },
  { name: 'Geist', stack: '"Geist", ui-sans-serif, system-ui, sans-serif', googleFontName: 'Geist', weights: [400, 500, 600, 700], category: 'sans' },
  { name: 'Plus Jakarta Sans', stack: '"Plus Jakarta Sans", ui-sans-serif, sans-serif', googleFontName: 'Plus Jakarta Sans', weights: [400, 500, 600, 700, 800], category: 'sans' },
  { name: 'DM Sans', stack: '"DM Sans", ui-sans-serif, sans-serif', googleFontName: 'DM Sans', weights: [400, 500, 600, 700], category: 'sans' },
  { name: 'Manrope', stack: '"Manrope", ui-sans-serif, sans-serif', googleFontName: 'Manrope', weights: [400, 500, 600, 700, 800], category: 'sans' },
  { name: 'Space Grotesk', stack: '"Space Grotesk", ui-sans-serif, sans-serif', googleFontName: 'Space Grotesk', weights: [400, 500, 600, 700], category: 'sans' },
  { name: 'Instrument Serif', stack: '"Instrument Serif", ui-serif, Georgia, serif', googleFontName: 'Instrument Serif', weights: [400], category: 'serif' },
  { name: 'Playfair Display', stack: '"Playfair Display", ui-serif, Georgia, serif', googleFontName: 'Playfair Display', weights: [400, 500, 600, 700, 800], category: 'serif' },
  { name: 'Fraunces', stack: '"Fraunces", ui-serif, Georgia, serif', googleFontName: 'Fraunces', weights: [400, 500, 600, 700], category: 'serif' },
  { name: 'EB Garamond', stack: '"EB Garamond", ui-serif, Georgia, serif', googleFontName: 'EB Garamond', weights: [400, 500, 600, 700], category: 'serif' },
  { name: 'Cormorant Garamond', stack: '"Cormorant Garamond", ui-serif, Georgia, serif', googleFontName: 'Cormorant Garamond', weights: [400, 500, 600, 700], category: 'serif' },
  { name: 'JetBrains Mono', stack: '"JetBrains Mono", ui-monospace, monospace', googleFontName: 'JetBrains Mono', weights: [400, 500, 600, 700, 800], category: 'mono' },
  { name: 'IBM Plex Mono', stack: '"IBM Plex Mono", ui-monospace, monospace', googleFontName: 'IBM Plex Mono', weights: [400, 500, 600, 700], category: 'mono' },
  { name: 'Caveat', stack: '"Caveat", cursive', googleFontName: 'Caveat', weights: [400, 500, 600, 700], category: 'display' },
  { name: 'Bebas Neue', stack: '"Bebas Neue", sans-serif', googleFontName: 'Bebas Neue', weights: [400], category: 'display' },
]

const loaded = new Set<string>()

export function ensureFontLoaded(name: string) {
  if (typeof document === 'undefined') return
  const font = FONTS.find((f) => f.name === name)
  if (!font || !font.googleFontName || loaded.has(name)) return
  loaded.add(name)
  const family = font.googleFontName.replace(/ /g, '+')
  const weights = font.weights.join(';')
  const href = `https://fonts.googleapis.com/css2?family=${family}:wght@${weights}&display=swap`
  if (document.querySelector(`link[href="${href}"]`)) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.crossOrigin = 'anonymous'
  link.href = href
  document.head.appendChild(link)
}

export function fontStack(name: string) {
  return FONTS.find((f) => f.name === name)?.stack ?? `"${name}", ui-sans-serif, system-ui, sans-serif`
}
