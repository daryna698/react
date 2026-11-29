import { createContext, use } from 'react'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

export const QueueContext = createContext(null)

/** { queue, canUndo, canRedo } з найближчого QueueProvider. */
export function useQueue() {
  const store = use(QueueContext)
  if (store === null) {
    throw new Error('useQueue must be used within a QueueProvider')
  }
  return useStore(
    store,
    useShallow((state) => ({
      queue: state.present,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
    })),
  )
}

/** dispatch ред'юсера черги з найближчого QueueProvider. */
export function useQueueDispatch() {
  const store = use(QueueContext)
  if (store === null) {
    throw new Error('useQueueDispatch must be used within a QueueProvider')
  }
  return useStore(store, (state) => state.dispatch)
}
