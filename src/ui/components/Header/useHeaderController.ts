import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject, TransitionEvent } from 'react'

export interface UseHeaderControllerOptions {
  isCollapsed: boolean
  menuOpen: boolean
  isMobile: boolean
  capsuleCollapsedWidth: number
  onCloseMenu: () => void
  onEscape?: () => void
  onCollapseChange?: (collapsed: boolean) => void
}

export interface HeaderController {
  capsuleRef: RefObject<HTMLDivElement | null>
  capsuleWidth: number | null
  handleCapsuleTransitionEnd: (event: TransitionEvent<HTMLElement>) => void
}

export function useHeaderController({
  isCollapsed,
  menuOpen,
  isMobile,
  capsuleCollapsedWidth,
  onCloseMenu,
  onEscape,
  onCollapseChange,
}: UseHeaderControllerOptions): HeaderController {
  const capsuleRef = useRef<HTMLDivElement | null>(null)
  const [capsuleWidth, setCapsuleWidthState] = useState<number | null>(null)
  const capsuleWidthRef = useRef<number | null>(null)
  const fullWidthRef = useRef(0)
  const initializedRef = useRef(false)
  const prevCapsuleStateRef = useRef({ collapsed: false, open: false })
  const resizeFrameRef = useRef(0)
  const layoutStateRef = useRef({ isCollapsed, isMobile, menuOpen })
  const collapsedWidthRef = useRef(capsuleCollapsedWidth)

  useLayoutEffect(() => {
    layoutStateRef.current = { isCollapsed, isMobile, menuOpen }
    collapsedWidthRef.current = capsuleCollapsedWidth
  }, [capsuleCollapsedWidth, isCollapsed, isMobile, menuOpen])

  const setCapsuleWidth = (width: number | null) => {
    capsuleWidthRef.current = width
    setCapsuleWidthState(width)
  }

  const measure = () => {
    const { isCollapsed: collapsed, isMobile: mobile, menuOpen: open } = layoutStateRef.current
    if (mobile || (collapsed && !open)) return
    const el = capsuleRef.current
    if (!el) return
    const restoreWidth = el.style.width
    const restoreTransitionProperty = el.style.transitionProperty
    el.style.transitionProperty = 'none'
    el.style.width = ''
    void el.offsetWidth
    fullWidthRef.current = el.offsetWidth
    el.style.width = restoreWidth
    el.style.transitionProperty = restoreTransitionProperty
  }

  const handleResize = () => {
    cancelAnimationFrame(resizeFrameRef.current)
    resizeFrameRef.current = requestAnimationFrame(() => {
      const { isCollapsed: collapsed, isMobile: mobile, menuOpen: open } = layoutStateRef.current
      if (mobile) { setCapsuleWidth(null); return }
      if (collapsed && !open) { setCapsuleWidth(collapsedWidthRef.current); return }
      measure()
      setCapsuleWidth(null)
    })
  }

  const closeMenuRef = useRef(onCloseMenu)
  const menuOpenRef = useRef(menuOpen)
  const onEscapeRef = useRef(onEscape)
  useEffect(() => { closeMenuRef.current = onCloseMenu }, [onCloseMenu])
  useEffect(() => { onEscapeRef.current = onEscape }, [onEscape])
  useEffect(() => { menuOpenRef.current = menuOpen }, [menuOpen])

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && menuOpenRef.current) { closeMenuRef.current(); onEscapeRef.current?.() }
  }

  useLayoutEffect(() => {
    if (!isMobile && (!isCollapsed || menuOpen)) measure()
    else fullWidthRef.current = 0
    initializedRef.current = true
    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      initializedRef.current = false
      cancelAnimationFrame(resizeFrameRef.current)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('keydown', handleKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const prevCollapsedRef = useRef<boolean | null>(null)
  useEffect(() => {
    const prev = prevCollapsedRef.current
    prevCollapsedRef.current = isCollapsed
    if (isMobile) return
    if (prev === null) { if (isCollapsed) onCollapseChange?.(true); return }
    if (prev !== isCollapsed) onCollapseChange?.(isCollapsed)
  }, [isCollapsed, isMobile, onCollapseChange])

  useLayoutEffect(() => {
    const prev = prevCapsuleStateRef.current
    const changed = prev.collapsed !== isCollapsed || prev.open !== menuOpen
    prevCapsuleStateRef.current = { collapsed: isCollapsed, open: menuOpen }
    if (!changed || !initializedRef.current) return undefined
    if (isMobile) return undefined
    if (!isCollapsed || menuOpen) measure()
    let secondFrame = 0
    const firstFrame = requestAnimationFrame(() => {
      const el = capsuleRef.current
      if (!el || fullWidthRef.current === 0) return
      if (isCollapsed && !menuOpen) {
        setCapsuleWidth(el.offsetWidth)
        secondFrame = requestAnimationFrame(() => setCapsuleWidth(collapsedWidthRef.current))
        return
      }
      if (isCollapsed && menuOpen) {
        setCapsuleWidth(collapsedWidthRef.current)
        secondFrame = requestAnimationFrame(() => setCapsuleWidth(fullWidthRef.current))
        return
      }
      if (capsuleWidthRef.current !== null) {
        setCapsuleWidth(collapsedWidthRef.current)
        secondFrame = requestAnimationFrame(() => setCapsuleWidth(fullWidthRef.current))
      }
    })
    return () => { cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame) }
  }, [isCollapsed, isMobile, menuOpen])

  const handleCapsuleTransitionEnd = (event: TransitionEvent<HTMLElement>) => {
    if (event.propertyName !== 'width') return
    if (!isCollapsed || menuOpen) setCapsuleWidth(null)
  }

  return { capsuleRef, capsuleWidth, handleCapsuleTransitionEnd }
}
