import { forwardRef, useCallback, useEffect, useRef, useState } from 'react'
import type { CalendarConfig } from '@/lib/types'
import { PageFrame } from '@/components/calendar/PageFrame'
import { MonthLayout } from '@/components/calendar/MonthLayout'
import { CanvasControls } from './CanvasControls'

type Props = {
  config: CalendarConfig
}

const MIN_SCALE = 0.15
const MAX_SCALE = 5

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}

export const Canvas = forwardRef<HTMLDivElement, Props>(function Canvas({ config }, pageRef) {
  const [today] = useState(() => new Date())
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 })
  const containerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startX: number; startY: number; viewX: number; viewY: number; pointerId: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  // Wheel zoom — has to be a native listener to call preventDefault (passive: false)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handler = (e: WheelEvent) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top
      setView((v) => zoomAt(v, -e.deltaY, cx, cy, rect.width, rect.height))
    }
    el.addEventListener('wheel', handler, { passive: false })
    return () => el.removeEventListener('wheel', handler)
  }, [])

  const zoomBy = useCallback((delta: number) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setView((v) => zoomAt(v, delta, rect.width / 2, rect.height / 2, rect.width, rect.height))
  }, [])

  const reset = useCallback(() => setView({ x: 0, y: 0, scale: 1 }), [])

  const fit = useCallback(() => {
    const c = containerRef.current
    const i = innerRef.current
    if (!c || !i) return
    const cRect = c.getBoundingClientRect()
    // Inner is currently transformed; we need its "untransformed" size. Read offsetWidth/Height.
    const iw = i.offsetWidth
    const ih = i.offsetHeight
    if (iw === 0 || ih === 0) return
    const padding = 64
    const scale = Math.min((cRect.width - padding) / iw, (cRect.height - padding) / ih, 1)
    setView({ x: 0, y: 0, scale: clamp(scale, MIN_SCALE, MAX_SCALE) })
  }, [])

  // Keyboard shortcuts for zoom/pan
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === '=' || e.key === '+') {
        e.preventDefault()
        zoomBy(200)
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault()
        zoomBy(-200)
      } else if (e.key === '0') {
        e.preventDefault()
        reset()
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault()
        fit()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [zoomBy, reset, fit])

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      viewX: view.x,
      viewY: view.y,
      pointerId: e.pointerId,
    }
    setDragging(true)
    ;(e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current
    if (!d || d.pointerId !== e.pointerId) return
    setView((v) => ({
      ...v,
      x: d.viewX + (e.clientX - d.startX),
      y: d.viewY + (e.clientY - d.startY),
    }))
  }

  function endDrag(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current
    if (!d) return
    try {
      ;(e.currentTarget as HTMLDivElement).releasePointerCapture(d.pointerId)
    } catch {
      // ignore
    }
    dragRef.current = null
    setDragging(false)
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className="relative h-full w-full overflow-hidden grid-pattern select-none touch-none"
      style={{ cursor: dragging ? 'grabbing' : 'grab' }}
    >
      {/* soft glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[60vh] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-25"
        style={{ background: 'radial-gradient(circle, var(--color-accent), transparent 70%)' }}
      />

      <div className="absolute inset-0 flex items-center justify-center">
        <div
          ref={innerRef}
          style={{
            transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
            transformOrigin: 'center center',
            transition: dragging ? 'none' : 'transform 80ms ease-out',
            willChange: 'transform',
          }}
        >
          <PageFrame ref={pageRef} config={config}>
            <MonthLayout config={config} today={today} />
          </PageFrame>
        </div>
      </div>

      <CanvasControls
        scale={view.scale}
        onZoomIn={() => zoomBy(300)}
        onZoomOut={() => zoomBy(-300)}
        onFit={fit}
        onReset={reset}
      />

      <div className="pointer-events-none absolute bottom-4 left-4 text-[10px] uppercase tracking-wider text-muted-foreground/60">
        Drag to pan · scroll to zoom · 0 reset · F fit
      </div>
    </div>
  )
})

function zoomAt(
  v: { x: number; y: number; scale: number },
  delta: number,
  cx: number,
  cy: number,
  Wc: number,
  Hc: number,
): { x: number; y: number; scale: number } {
  const factor = Math.exp(delta * 0.0015)
  const newScale = clamp(v.scale * factor, MIN_SCALE, MAX_SCALE)
  if (newScale === v.scale) return v
  // Vector from container center to cursor
  const dxc = cx - Wc / 2
  const dyc = cy - Hc / 2
  // Cursor distance from element's center in element-local (pre-transform) coords
  const ex = (dxc - v.x) / v.scale
  const ey = (dyc - v.y) / v.scale
  // Recompute translation so the same element-local point stays under the cursor
  const newX = dxc - ex * newScale
  const newY = dyc - ey * newScale
  return { x: newX, y: newY, scale: newScale }
}
