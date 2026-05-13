import { useStore } from 'zustand'
import { useCalendarStore } from './useCalendarStore'

/** Subscribe to undo/redo availability and expose undo/redo callbacks. */
export function useCalendarHistory() {
  const pastStates = useStore(useCalendarStore.temporal, (s) => s.pastStates)
  const futureStates = useStore(useCalendarStore.temporal, (s) => s.futureStates)
  const undo = useCalendarStore.temporal.getState().undo
  const redo = useCalendarStore.temporal.getState().redo

  return {
    canUndo: pastStates.length > 0,
    canRedo: futureStates.length > 0,
    undo,
    redo,
  }
}
