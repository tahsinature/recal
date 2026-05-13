import type { PageSize } from './types'

export type PageDim = { w: number | null; h: number | null; label: string; aspect: string }

export const PAGE_SIZES: Record<PageSize, PageDim> = {
  auto: { w: null, h: null, label: 'Auto (fit content)', aspect: 'auto' },
  a4: { w: 794, h: 1123, label: 'A4 (210×297mm)', aspect: '794 / 1123' },
  letter: { w: 816, h: 1056, label: 'Letter (8.5×11in)', aspect: '816 / 1056' },
  square: { w: 800, h: 800, label: 'Square (1:1)', aspect: '1 / 1' },
  instagram: { w: 1080, h: 1350, label: 'Instagram (4:5)', aspect: '1080 / 1350' },
  story: { w: 1080, h: 1920, label: 'Story (9:16)', aspect: '1080 / 1920' },
  wide: { w: 1280, h: 720, label: 'Wide (16:9)', aspect: '1280 / 720' },
}
