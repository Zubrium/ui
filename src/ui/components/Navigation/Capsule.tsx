import { useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ComponentType, Ref, TransitionEvent } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { getHeaderMetrics } from './headerMetrics'
import { NavPanelDropdown, NavPanelSurface } from './Capsule.styles'

export interface Item {
  id: string
  title: string
  to: string
  icon: ComponentType<{ className?: string; style?: CSSProperties; 'aria-hidden'?: boolean }>
  disabled?: boolean
}

export interface SkipLinkConfig {
  /** Id of the element to jump to. */
  targetId: string
  /** Visible text of the link. */
  label?: string
}

/** Sizes for the capsule and its items, in px. */
export interface NavPanelSizes {
  itemSize: number
  itemLabelMax: number
  iconSize: number
  burgerSize: number
  burgerBarWidth: number
  /** Panel content inset (px) on every side. */
  capsulePadding: number
  /** Space between the capsule's children (px). */
  capsuleGap: number
  /**
   * Header gutter (px) — the distance from the viewport edge to the logo and
   * burger. The mobile dropdown aligns to these gutters so it forms a single
   * vertical line with the logo on one side and the burger on the other.
   */
  gutter: number
}

/** Non-dimensional styles, passed as CSS values (usually `var(...)` refs). */
export interface NavPanelStyleValues {
  radiusPill: string
  radiusPanelStacked: string
  blur: string
  shadowPanel: string
  /** Gradient hairline painted around the capsule. */
  stroke: string
  shadowItemHover: string
  shadowItemActive: string
  surfaceItemHover: string
  surfaceItemActive: string
  focusColor: string
  easing: string
  durationCapsule: string
  durationBurger: string
}

export type NavPanelPreset = 'desktop' | 'compact' | 'mobile'

export const defaultNavPanelStyles: NavPanelStyleValues = {
  radiusPill: 'var(--radius-pill)',
  radiusPanelStacked: 'var(--header-panel-stacked-radius, var(--radius-panel))',
  blur: 'var(--header-panel-blur, 24px)',
  shadowPanel: 'var(--shadow-capsule)',
  stroke: 'var(--stroke-panel-gradient)',
  shadowItemHover: 'none',
  shadowItemActive: 'var(--shadow-moving)',
  surfaceItemHover: 'var(--surface-hover)',
  surfaceItemActive: 'var(--surface-selected)',
  focusColor: 'var(--color-focus)',
  easing: 'var(--ease-out)',
  durationCapsule: 'var(--duration-capsule)',
  durationBurger: 'var(--duration-base)',
}

export function getNavPanelPresetSizes(preset: NavPanelPreset): NavPanelSizes {
  const metrics = getHeaderMetrics({ isMobile: preset === 'mobile', isCompact: preset === 'compact' })
  return {
    itemSize: metrics.itemSize,
    itemLabelMax: metrics.itemLabelMax,
    iconSize: metrics.iconSize,
    burgerSize: metrics.burgerSize,
    burgerBarWidth: metrics.burgerBarWidth,
    capsulePadding: metrics.capsulePadding,
    capsuleGap: metrics.capsuleGap,
    gutter: metrics.headerInline,
  }
}

export interface Props {
  items: readonly Item[]
  activeId?: string | null
  /** Collapsed capsule hides its items until the menu is opened. */
  collapsed?: boolean
  /** Menu (and its burger toggle) is open. */
  open?: boolean
  /** Mobile opened menu stacks items vertically with permanent labels. */
  stacked?: boolean
  /** Explicit px width while the capsule animates; `undefined` lets CSS decide. */
  width?: number | string
  hoveredId?: string | null
  /** Preset used when `sizes` are not provided. */
  preset?: NavPanelPreset
  /** Breakpoint-resolved sizes supplied by the caller. */
  sizes?: NavPanelSizes
  /** Non-dimensional style values supplied by the caller. */
  styles?: NavPanelStyleValues
  /** Collapsed capsule width (px) used when no explicit `width` is given. */
  collapsedWidth?: number
  /** Clips links while the capsule changes between compact and expanded widths. */
  clipContent?: boolean
  /** Renders a keyboard "skip to content" link as the first focusable element. */
  skipLink?: SkipLinkConfig
  onToggle?: () => void
  onHoverChange?: (id: string | null) => void
  onNavigate?: (item: Item) => void
  onTransitionEnd?: (event: TransitionEvent<HTMLElement>) => void
  className?: string
  /** Ref to the capsule element (used by the caller for width measurement). */
  ref?: Ref<HTMLDivElement>
  /** Ref to the semantic navigation landmark. */
  containerRef?: Ref<HTMLElement>
  /** Ref to the menu toggle, used to keep keyboard focus anchored on close. */
  menuButtonRef?: Ref<HTMLButtonElement>
  /** Stable id used by aria-controls and the navigation landmark. */
  navigationId?: string
}

function SkipLink({ targetId, label = 'Перейти к содержимому' }: SkipLinkConfig) {
  return (
    <a
      href={`#${targetId}`}
      className={cn(
        'sr-only',
        'focus:not-sr-only focus:absolute focus:left-0 focus:top-2 focus:z-[1001] focus:whitespace-nowrap focus:rounded-[var(--radius-pill)] focus:bg-[var(--color-accent)] focus:px-[var(--space-md)] focus:py-[var(--space-sm)] focus:text-xs focus:font-bold focus:text-[var(--color-on-accent)] focus:no-underline',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--nav-focus-ring)]',
        'pointer-events-auto',
      )}
    >
      {label}
    </a>
  )
}

function Burger({
  open,
  onClick,
  sizes,
  styles,
  controlsId,
  buttonRef,
}: {
  open: boolean
  onClick?: () => void
  sizes: NavPanelSizes
  styles: NavPanelStyleValues
  controlsId: string
  buttonRef?: Ref<HTMLButtonElement>
}) {
  const barStyle: CSSProperties = {
    width: sizes.burgerBarWidth,
    transitionDuration: styles.durationBurger,
  }

  const bar = (variant?: string) =>
    cn(
      'h-0.5 rounded-full bg-[var(--color-ink)] transition-[transform,opacity,background-color]',
      open && variant,
    )

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={open}
      aria-controls={controlsId}
      aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
      onClick={onClick}
      className={cn(
        'flex shrink-0 cursor-pointer flex-col items-center justify-center gap-[5px] rounded-[var(--nav-radius-pill)] border-0 p-0 outline-none',
        'hover:scale-[1.03] hover:bg-[var(--nav-item-surface-hover)]',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--nav-focus-ring)]',
      )}
      style={{
        width: sizes.burgerSize,
        height: sizes.burgerSize,
        transitionProperty: 'opacity, transform',
        transitionDuration: `${styles.durationBurger}, ${styles.durationBurger}`,
        transitionTimingFunction: `ease, ${styles.easing}`,
      }}
    >
      <span className={bar('translate-y-[7px] rotate-45')} style={barStyle} />
      <span className={bar('scale-x-0 opacity-0')} style={barStyle} />
      <span className={bar('-translate-y-[7px] -rotate-45')} style={barStyle} />
    </button>
  )
}

function NavLink({
  item,
  active,
  labelVisible,
  hidden,
  stacked,
  sizes,
  styles,
  onHoverChange,
  onNavigate,
}: {
  item: Item
  active: boolean
  labelVisible: boolean
  hidden: boolean
  stacked: boolean
  sizes: NavPanelSizes
  styles: NavPanelStyleValues
  onHoverChange?: (id: string | null) => void
  onNavigate?: (item: Item) => void
}) {
  const Icon = item.icon

  const linkStyle: CSSProperties = {
    height: sizes.itemSize,
    maxWidth: hidden ? 0 : sizes.itemSize,
    minWidth: hidden ? 0 : sizes.itemSize,
    transitionProperty: 'max-width, opacity, visibility, background, transform, box-shadow',
    transitionDuration: `${styles.durationCapsule}, ${styles.durationCapsule}, 0s, ${styles.durationCapsule}, ${styles.durationCapsule}, ${styles.durationCapsule}`,
    transitionTimingFunction: `${styles.easing}, ease, ease, ease, ${styles.easing}, ease`,
  }

  return (
    <Link
      to={item.to}
      aria-label={item.title}
      aria-current={active ? 'page' : undefined}
      aria-disabled={item.disabled || undefined}
      tabIndex={item.disabled ? -1 : undefined}
      onMouseEnter={() => onHoverChange?.(item.id)}
      onMouseLeave={() => onHoverChange?.(null)}
      onFocus={() => onHoverChange?.(item.id)}
      onBlur={() => onHoverChange?.(null)}
      onClick={(event) => {
        if (item.disabled) {
          event.preventDefault()
          return
        }
        onNavigate?.(item)
      }}
      className={cn(
        'relative flex shrink-0 items-center justify-center text-[var(--color-ink)] no-underline',
        stacked ? 'ui-inset-corners' : 'rounded-[var(--nav-radius-pill)]',
        'hover:bg-[var(--nav-item-surface-hover)] hover:[box-shadow:var(--nav-shadow-item-hover)]',
        'active:scale-[.96]',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--nav-focus-ring)]',
        'ui-choice',
        hidden && 'pointer-events-none invisible min-w-0 max-w-0 px-0 py-0 opacity-0',
        stacked && 'justify-start gap-3 px-4',
        !stacked && 'justify-start',
        !stacked && labelVisible && 'pr-4',
        item.disabled && 'cursor-not-allowed opacity-45',
      )}
      style={{
        ...linkStyle,
        ...(stacked
          ? {
              maxWidth: 'none', minWidth: 0, width: '100%',
              '--corner-outer': styles.radiusPanelStacked,
              '--corner-inset': `calc(${Math.max(12, sizes.capsulePadding)}px + var(--border-width))`,
              '--choice-shadow': styles.shadowItemActive,
            } as CSSProperties
          : hidden
            ? { paddingLeft: 0 }
            : { paddingLeft: (sizes.itemSize - sizes.iconSize) / 2 }),
        ...(labelVisible && !stacked && !hidden
          ? { maxWidth: sizes.itemLabelMax, minWidth: sizes.itemSize, width: 'fit-content' }
          : null),
      }}
    >
      <span
        className="flex shrink-0 items-center justify-center overflow-visible"
        style={{ width: sizes.iconSize, height: sizes.iconSize }}
      >
        <Icon
          aria-hidden
          className="block overflow-visible"
          style={{ width: sizes.iconSize, height: sizes.iconSize }}
        />
      </span>
      <span
        className={cn(
          'overflow-hidden whitespace-nowrap text-(length:--type-nav) text-inherit',
          stacked ? 'min-w-0 max-w-none pl-0 opacity-100' : 'min-w-0 pl-3',
          !stacked && (labelVisible ? 'max-w-[200px] opacity-100' : 'max-w-0 pl-0 opacity-0'),
        )}
        style={{
          fontWeight: active ? 'var(--weight-selected)' : 'var(--weight-label)',
          lineHeight: 'var(--leading-ui)',
          transitionProperty: 'max-width, opacity, padding',
          transitionDuration: `${styles.durationCapsule}, ${styles.durationBurger}, ${styles.durationBurger}`,
          transitionDelay: `0s, ${styles.durationBurger}, 0s`,
          transitionTimingFunction: `${styles.easing}, ease, ease`,
        }}
      >
        {item.title}
      </span>
    </Link>
  )
}

/**
 * Pure presentational nav capsule. Layout and colors come from global tokens;
 * sizing and non-dimensional styles are supplied by the caller via props, so
 * this primitive stays free of any feature-specific token names.
 */
export function NavPanel({
  items,
  activeId = null,
  collapsed = false,
  open = false,
  stacked = false,
  width,
  hoveredId,
  preset = 'desktop',
  sizes: sizesProp,
  styles = defaultNavPanelStyles,
  collapsedWidth,
  clipContent = false,
  skipLink,
  onToggle,
  onHoverChange,
  onNavigate,
  onTransitionEnd,
  className,
  ref,
  containerRef,
  menuButtonRef,
  navigationId,
}: Props) {
  const sizes = sizesProp ?? getNavPanelPresetSizes(preset)
  const generatedId = useId()
  const resolvedNavigationId = navigationId ?? `primary-navigation-${generatedId}`
  const navRef = useRef<HTMLElement>(null)
  const [dropdownTop, setDropdownTop] = useState<number>()
  useImperativeHandle(containerRef, () => navRef.current!, [])
  useLayoutEffect(() => {
    const nav = navRef.current
    if (!stacked || !nav) return
    const measure = () => setDropdownTop(nav.getBoundingClientRect().bottom)
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    observer?.observe(nav)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [stacked, open])
  const [internalHoveredId, setInternalHoveredId] = useState<string | null>(null)
  const resolvedHoveredId = hoveredId !== undefined ? hoveredId : internalHoveredId
  const handleHoverChange = (id: string | null) => {
    if (hoveredId === undefined) setInternalHoveredId(id)
    onHoverChange?.(id)
  }
  const hideItems = collapsed && !open
  const resolvedCollapsedWidth = collapsedWidth ?? (sizes.burgerSize + 2 * (sizes.capsulePadding + 1))
  const resolvedWidth = width ?? (hideItems ? resolvedCollapsedWidth : undefined)

  const style: CSSProperties = { width: resolvedWidth }
  const navigationStyle: CSSProperties = {
    '--nav-radius-pill': styles.radiusPill,
    '--nav-radius-panel-stacked': styles.radiusPanelStacked,
    '--nav-blur': styles.blur,
    '--nav-shadow-panel': styles.shadowPanel,
    '--nav-stroke': styles.stroke,
    '--nav-shadow-item-hover': styles.shadowItemHover,
    '--choice-shadow': styles.shadowItemActive,
    '--nav-item-surface-hover': styles.surfaceItemHover,
    '--choice-fill': styles.surfaceItemActive === defaultNavPanelStyles.surfaceItemActive ? undefined : styles.surfaceItemActive,
    '--nav-focus-ring': styles.focusColor,
  } as CSSProperties

  const panelBase = cn(
    'pointer-events-auto flex',
    className,
  )

  const panelClassName = cn(
    panelBase,
    'items-center',
    hideItems && 'justify-center !gap-0',
    clipContent && 'overflow-hidden',
    stacked && 'flex-col items-stretch',
  )

  const panelStyle: CSSProperties = {
    ...style,
    padding: stacked ? Math.max(12, sizes.capsulePadding) : sizes.capsulePadding,
    gap: sizes.capsuleGap,
    borderRadius: stacked ? styles.radiusPanelStacked : styles.radiusPill,
    backdropFilter: `blur(${styles.blur})`,
    WebkitBackdropFilter: `blur(${styles.blur})`,
    transitionProperty: 'width, padding, gap',
    transitionDuration: `${styles.durationCapsule}, ${styles.durationCapsule}, ${styles.durationCapsule}`,
    transitionTimingFunction: `${styles.easing}, ${styles.easing}, ${styles.easing}`,
  }

  const content = (
    <>
      {collapsed || open ? (
        <Burger
          open={open}
          onClick={onToggle}
          sizes={sizes}
          styles={styles}
          controlsId={`${resolvedNavigationId}-items`}
          buttonRef={menuButtonRef}
        />
      ) : null}
      {items.map((item) => (
        <NavLink
          key={item.id}
          item={item}
          active={activeId === item.id}
          labelVisible={resolvedHoveredId === item.id}
          hidden={hideItems}
          stacked={stacked}
          sizes={sizes}
          styles={styles}
          onHoverChange={handleHoverChange}
          onNavigate={onNavigate}
        />
      ))}
    </>
  )

  if (stacked) {
    // On mobile the burger capsule stays in flow (so the logo keeps its left
    // anchor) and holds the toggle in place; the items drop into a separate
    // fixed dropdown that opens *below* the burger, so the X stays visible.
    const anchorStyle: CSSProperties = {
      width: collapsedWidth,
      padding: sizes.capsulePadding,
      gap: sizes.capsuleGap,
      borderRadius: styles.radiusPill,
      backdropFilter: `blur(${styles.blur})`,
      WebkitBackdropFilter: `blur(${styles.blur})`,
      transitionProperty: 'width, padding, gap',
      transitionDuration: `${styles.durationCapsule}, ${styles.durationCapsule}, ${styles.durationCapsule}`,
      transitionTimingFunction: `${styles.easing}, ${styles.easing}, ${styles.easing}`,
    }

    const dropdownStyle: CSSProperties = {
      padding: Math.max(12, sizes.capsulePadding),
      gap: sizes.capsuleGap,
      borderRadius: styles.radiusPanelStacked,
      backdropFilter: `blur(${styles.blur})`,
      WebkitBackdropFilter: `blur(${styles.blur})`,
      transformOrigin: 'top right',
    }

    return (
      <nav
        id={resolvedNavigationId}
        ref={navRef}
        aria-label="Основная навигация"
        className="pointer-events-auto relative z-[1000] w-max"
        style={navigationStyle}
      >
        {skipLink ? <SkipLink {...skipLink} /> : null}
        <NavPanelSurface
          data-corner="round"
          ref={ref}
          id={`${resolvedNavigationId}-items`}
          style={anchorStyle}
          className={cn(panelBase, 'relative z-[2] items-center justify-center')}
        >
          <Burger
            open={open}
            onClick={onToggle}
            sizes={sizes}
            styles={styles}
            controlsId={`${resolvedNavigationId}-menu`}
            buttonRef={menuButtonRef}
          />
        </NavPanelSurface>
        <NavPanelDropdown
          data-corner="smooth"
          id={`${resolvedNavigationId}-menu`}
          style={{
            position: 'fixed',
            top: dropdownTop === undefined ? undefined : `calc(${dropdownTop}px + var(--space-md))`,
            visibility: dropdownTop === undefined ? 'hidden' : undefined,
            right: sizes.gutter,
            left: sizes.gutter,
            ...dropdownStyle,
          }}
          className={cn(
            panelBase,
            'w-auto max-w-none flex-col items-stretch origin-top-right transition-[opacity,transform] duration-300',
            open
              ? 'pointer-events-auto scale-100 opacity-100'
              : 'pointer-events-none invisible scale-[.98] opacity-0',
          )}
          aria-hidden={!open}
          onTransitionEnd={onTransitionEnd}
        >
          {items.map((item) => (
            <NavLink
              key={item.id}
              item={item}
              active={activeId === item.id}
              labelVisible={resolvedHoveredId === item.id || activeId === item.id}
              hidden={false}
              stacked
              sizes={sizes}
              styles={styles}
              onHoverChange={handleHoverChange}
              onNavigate={onNavigate}
            />
          ))}
        </NavPanelDropdown>
      </nav>
    )
  }

  return (
    <nav
      id={resolvedNavigationId}
      ref={navRef}
      aria-label="Основная навигация"
      className="pointer-events-auto relative z-[1000] w-max"
      style={navigationStyle}
    >
      {skipLink ? <SkipLink {...skipLink} /> : null}
      <NavPanelSurface
        data-corner={stacked ? 'smooth' : 'round'}
        ref={ref}
        id={`${resolvedNavigationId}-items`}
        style={panelStyle}
        className={panelClassName}
        onTransitionEnd={onTransitionEnd}
      >
        {content}
      </NavPanelSurface>
    </nav>
  )
}
