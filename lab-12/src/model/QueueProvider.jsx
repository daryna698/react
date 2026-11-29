import { useState } from 'react'
import { createStore } from 'zustand'
import { loadOrders } from '../data/orders.js'
import { QueueContext } from './queueContext.js'
import { createInitialState, queueReducer } from './queueReducer.js'
import { createHistory, withUndo } from './withUndo.js'

const undoableQueue = withUndo(queueReducer)

function createQueueStore() {
  return createStore((set) => ({
    ...createHistory(createInitialState(loadOrders())),
    dispatch: (action) =>
      set((state) => {
        const next = undoableQueue(state, action)
        return next === state ? state : next
      }),
  }))
}

export default function QueueProvider({ children }) {
  const [store] = useState(createQueueStore)

  return <QueueContext value={store}>{children}</QueueContext>
}
