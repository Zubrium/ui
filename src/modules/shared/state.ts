import { useState } from 'react'

export function useHistory<T>(initial: T, limit = 100) {
  const [{ past, now, future }, set] = useState<{ past: T[]; now: T; future: T[] }>({
    past: [],
    now: initial,
    future: [],
  })
  return {
    now,
    previous: past.at(-1),
    next: future[0],
    canUndo: !!past.length,
    canRedo: !!future.length,
    commit: (next: T) => set((s) => ({ past: [...s.past, s.now].slice(-limit), now: next, future: [] })),
    undo: () =>
      set((s) =>
        s.past.length
          ? { past: s.past.slice(0, -1), now: s.past[s.past.length - 1], future: [s.now, ...s.future] }
          : s,
      ),
    redo: () =>
      set((s) =>
        s.future.length ? { past: [...s.past, s.now], now: s.future[0], future: s.future.slice(1) } : s,
      ),
  }
}
