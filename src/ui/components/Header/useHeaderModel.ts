import { useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'
import type { Item } from '../NavPanel/NavPanel'
import { getHeaderMetrics, type HeaderMetrics } from './headerMetrics'
export type { HeaderMetrics }

const MOBILE_QUERY = '(max-width: 768px)'
const COMPACT_QUERY = '(max-width: 1024px)'

function useMediaQuery(query: string, onMatchChange?: (matches: boolean) => void): boolean {
  const subscribe = useCallback(
    (notifySnapshotChange: () => void) => {
      const mediaQueryList = window.matchMedia(query)
      const handleChange = () => {
        onMatchChange?.(mediaQueryList.matches)
        notifySnapshotChange()
      }
      mediaQueryList.addEventListener('change', handleChange)
      return () => mediaQueryList.removeEventListener('change', handleChange)
    },
    [onMatchChange, query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}

function useScrolledPast(offset: number, onExpandedScroll?: () => void, onCollapsedScroll?: () => void): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    let wasScrolledPast = window.scrollY > offset
    const handleScroll = () => {
      const isScrolledPast = window.scrollY > offset
      if (isScrolledPast !== wasScrolledPast) {
        wasScrolledPast = isScrolledPast
        if (isScrolledPast) onCollapsedScroll?.()
        else onExpandedScroll?.()
      }
      onChange()
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [offset, onCollapsedScroll, onExpandedScroll])
  const getSnapshot = useCallback(() => window.scrollY > offset, [offset])
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

export interface UseHeaderModelOptions {
  items: readonly Item[]
  collapseOffset: number
  onMenuChange?: (open: boolean) => void
}

export interface HeaderModel {
  items: readonly Item[]
  activeId: string | null
  hoveredId: string | null
  setHoveredId: (id: string | null) => void
  menuOpen: boolean
  toggleMenu: () => void
  closeMenu: () => void
  isCollapsed: boolean
  hasScrolled: boolean
  isMobile: boolean
  stacked: boolean
  logoHidden: boolean
  needsSpacer: boolean
  metrics: HeaderMetrics
}

interface MenuState { open: boolean; locationKey: string; openedOnMobile: boolean }

export function useHeaderModel({ items, collapseOffset, onMenuChange }: UseHeaderModelOptions): HeaderModel {
  const location = useLocation()
  const [menu, setMenu] = useState<MenuState>(() => ({ open: false, locationKey: location.key, openedOnMobile: false }))
  const menuRef = useRef(menu)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const clearHoveredId = useCallback(() => setHoveredId(null), [])

  const closeMenuOnScrollUp = useCallback(() => {
    const currentMenu = menuRef.current
    if (!currentMenu.open || currentMenu.openedOnMobile) return
    const closedMenu = { open: false, locationKey: location.key, openedOnMobile: false }
    menuRef.current = closedMenu
    setMenu(closedMenu)
    onMenuChange?.(false)
  }, [location.key, onMenuChange])

  const handleMobileQueryChange = useCallback((matches: boolean) => {
    const currentMenu = menuRef.current
    if (matches || !currentMenu.open || !currentMenu.openedOnMobile) return
    const closedMenu = { open: false, locationKey: location.key, openedOnMobile: false }
    menuRef.current = closedMenu
    setMenu(closedMenu)
    onMenuChange?.(false)
  }, [location.key, onMenuChange])

  const isMobile = useMediaQuery(MOBILE_QUERY, handleMobileQueryChange)
  const isCompact = useMediaQuery(COMPACT_QUERY)
  const isScrolledPast = useScrolledPast(collapseOffset, closeMenuOnScrollUp, clearHoveredId)
  const hasScrolled = useScrolledPast(0)
  const isCollapsed = isMobile || isScrolledPast
  const metrics = getHeaderMetrics({ isMobile, isCompact })
  const menuOpen = menu.open && menu.locationKey === location.key && (isMobile || !menu.openedOnMobile)

  const setMenuOpen = useCallback((open: boolean) => {
    const nextMenu = { open, locationKey: location.key, openedOnMobile: isMobile }
    menuRef.current = nextMenu
    setMenu(nextMenu)
    onMenuChange?.(open)
  }, [isMobile, location.key, onMenuChange])

  const toggleMenu = useCallback(() => setMenuOpen(!menuOpen), [menuOpen, setMenuOpen])
  const closeMenu = useCallback(() => setMenuOpen(false), [setMenuOpen])
  const activeId = items.find((item) => item.to === location.pathname)?.id ?? null

  return { items, activeId, hoveredId, setHoveredId, menuOpen, toggleMenu, closeMenu, isCollapsed, hasScrolled, isMobile, stacked: isMobile, logoHidden: isCollapsed && !isMobile, needsSpacer: location.pathname !== '/', metrics }
}
