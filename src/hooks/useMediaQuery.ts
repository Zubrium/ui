import * as React from 'react'

export function useMediaQuery(query: string | null): boolean {
  const subscribe = React.useCallback((onChange: () => void) => {
    if (!query || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
    const mql = window.matchMedia(query)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])
  return React.useSyncExternalStore(
    subscribe,
    () => (query && typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : false),
    () => false,
  )
}
