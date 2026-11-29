/**
 * Ред'юсер вищого порядку: отримує ред'юсер і повертає новий, який веде
 * історію змін. Стан нового ред'юсера — історія:
 *
 *   { past: [...], present, future: [...] }
 */
export function withUndo(reducer, limit = 20) {
  return function undoableReducer(history, action) {
    const { past, present, future } = history

    switch (action.type) {
      case 'undo': {
        if (past.length === 0) return history
        const previous = past[past.length - 1]
        const newPast = past.slice(0, past.length - 1)
        return {
          past: newPast,
          present: previous,
          future: [present, ...future],
        }
      }

      case 'redo': {
        if (future.length === 0) return history
        const next = future[0]
        const newFuture = future.slice(1)
        return {
          past: [...past, present].slice(-limit),
          present: next,
          future: newFuture,
        }
      }

      default: {
        const nextPresent = reducer(present, action)
        if (nextPresent === present) return history
        return {
          past: [...past, present].slice(-limit),
          present: nextPresent,
          future: [],
        }
      }
    }
  }
}

/** Історія, з якої починають: present і порожні past та future. */
export function createHistory(present) {
  return {
    past: [],
    present,
    future: [],
  }
}
