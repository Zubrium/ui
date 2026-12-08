import { useCallback, useEffect, useRef } from 'react'
import { Container, Position, Spacer, Stack } from '@/ui/layouts'
import type { Item, NavPanelPreset } from '../NavPanel/NavPanel'
import { NavPanel, defaultNavPanelStyles, getNavPanelPresetSizes } from '../NavPanel/NavPanel'
import { ThemeToggle } from '../ThemeToggle/ThemeToggle'
import { useHeaderModel } from './useHeaderModel'
import { HeaderStyles } from './Header.styles'
import { useHeaderController } from './useHeaderController'

export interface HeaderProps {
  items: readonly Item[]
  /** Render brand area (logo/link). */
  brand: (props: { hidden: boolean; logoHeight: number | string }) => React.ReactNode
  /** Right-side action (defaults to ThemeToggle). */
  action?: (props: { visible: boolean }) => React.ReactNode
  collapseOffset?: number
  onCollapseChange?: (collapsed: boolean) => void
  onMenuChange?: (open: boolean) => void
  className?: string
}

function presetForViewport(isMobile: boolean, isCompact: boolean): NavPanelPreset {
  if (isMobile) return 'mobile'
  if (isCompact) return 'compact'
  return 'desktop'
}

/** Ready-made site header: brand + nav capsule + optional action, with collapse/menu behavior. */
export function Header({
  items,
  brand,
  action,
  collapseOffset = 50,
  onCollapseChange,
  onMenuChange,
  className,
}: HeaderProps) {
  const model = useHeaderModel({ items, collapseOffset, onMenuChange })
  const { closeMenu, hasScrolled, isMobile, menuOpen, metrics } = model
  const navigationRef = useRef<HTMLElement | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const { capsuleRef, capsuleWidth, handleCapsuleTransitionEnd } = useHeaderController({
    isCollapsed: model.isCollapsed,
    menuOpen: model.menuOpen,
    isMobile: model.isMobile,
    capsuleCollapsedWidth: model.metrics.capsuleCollapsedWidth,
    onCloseMenu: model.closeMenu,
    onEscape: () => menuButtonRef.current?.focus(),
    onCollapseChange,
  })

  const handleNavigate = useCallback(() => {
    closeMenu()
    if (isMobile) requestAnimationFrame(() => menuButtonRef.current?.focus())
  }, [closeMenu, isMobile])

  useEffect(() => {
    if (!menuOpen) return
    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !navigationRef.current?.contains(event.target)) closeMenu()
    }
    document.addEventListener('pointerdown', handleOutsidePointerDown)
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown)
  }, [closeMenu, menuOpen])

  const preset = presetForViewport(model.isMobile, model.metrics.headerInline < 72)
  const sizes = getNavPanelPresetSizes(preset)
  const allowNavHover = !model.isCollapsed && capsuleWidth === null

  return (
    <HeaderStyles data-part="header" className={className}>
      <Position position="fixed" top="headerTop" insetX layer="navigation" pointerEvents="none">
        <Container size="page" gutter="page">
          <div style={{ minHeight: metrics.headerHeight, position: 'relative' }}>
            <Stack direction="row-reverse" align="center" justify="between">
            <div data-part="navigationControls">
              <NavPanel
                ref={capsuleRef}
                containerRef={navigationRef}
                menuButtonRef={menuButtonRef}
                navigationId="primary-navigation"
                items={model.items}
                activeId={model.activeId}
                collapsed={model.isCollapsed}
                open={model.menuOpen}
                stacked={model.stacked}
                clipContent={model.isCollapsed || capsuleWidth !== null}
                width={capsuleWidth ?? undefined}
                hoveredId={allowNavHover ? model.hoveredId : null}
                preset={preset}
                sizes={sizes}
                styles={defaultNavPanelStyles}
                collapsedWidth={metrics.capsuleCollapsedWidth}
                skipLink={{ targetId: 'main-content' }}
                onToggle={model.toggleMenu}
                onHoverChange={allowNavHover ? model.setHoveredId : undefined}
                onNavigate={handleNavigate}
                onTransitionEnd={handleCapsuleTransitionEnd}
              />
              {(action ?? ((p) => <ThemeToggle {...p} />))({ visible: !hasScrolled })}
            </div>
            {brand({ hidden: model.logoHidden, logoHeight: metrics.logoHeight })}
          </Stack>
          </div>
        </Container>
      </Position>
      {model.needsSpacer ? <Spacer size="header" axis="y" /> : null}
    </HeaderStyles>
  )
}
