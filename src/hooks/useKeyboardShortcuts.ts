import { useEffect } from 'react'

type Handlers = {
  onUndo?: () => void
  onRedo?: () => void
  onPrevMonth?: () => void
  onNextMonth?: () => void
  onExport?: () => void
}

export function useKeyboardShortcuts({ onUndo, onRedo, onPrevMonth, onNextMonth, onExport }: Handlers) {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        onUndo?.()
      } else if ((mod && e.key === 'z' && e.shiftKey) || (mod && e.key === 'y')) {
        e.preventDefault()
        onRedo?.()
      } else if (mod && e.key === 'e') {
        e.preventDefault()
        onExport?.()
      } else if (e.key === 'ArrowLeft' && !mod) {
        onPrevMonth?.()
      } else if (e.key === 'ArrowRight' && !mod) {
        onNextMonth?.()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onUndo, onRedo, onPrevMonth, onNextMonth, onExport])
}
