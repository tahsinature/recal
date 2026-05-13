import { forwardRef } from 'react'
import type { CalendarConfig } from '@/lib/types'
import { PAGE_SIZES } from '@/lib/page-sizes'

type Props = {
  config: CalendarConfig
  children: React.ReactNode
}

export const PageFrame = forwardRef<HTMLDivElement, Props>(function PageFrame({ config, children }, ref) {
  const size = PAGE_SIZES[config.pageSize]
  const isFixed = size.w !== null && size.h !== null

  const bg = config.pageBackgroundTransparent ? 'transparent' : config.pageBackground

  return (
    <div
      ref={ref}
      data-recal-page
      style={{
        background: bg,
        padding: config.pagePadding,
        boxSizing: 'border-box',
        position: 'relative',
        width: isFixed ? size.w! : 'auto',
        aspectRatio: isFixed ? size.aspect : undefined,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: config.pageBackgroundTransparent ? 0 : 6,
        overflow: 'hidden',
      }}
    >
      {config.pageBackgroundImage && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${config.pageBackgroundImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: config.pageBackgroundImageOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
      <div style={{ position: 'relative', width: '100%' }}>{children}</div>
    </div>
  )
})
