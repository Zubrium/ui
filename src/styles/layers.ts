/** Global layers use the same CSS tokens as the kit's portal surfaces. */
export const GLOBAL_LAYERS = {
  navigation: 'var(--layer-navigation)',
  cookie: 'var(--layer-cookie-notice)',
  modal: 'var(--layer-modal)',
  popover: 'var(--layer-popover)',
  toast: 'var(--layer-toast)',
} as const

/** Local layers are intended for an isolated Anchor. */
export const LOCAL_LAYERS = {
  background: 'var(--local-layer-background)',
  content: 'var(--local-layer-content)',
  decoration: 'var(--local-layer-decoration)',
  foreground: 'var(--local-layer-foreground)',
} as const

export type GlobalLayer = keyof typeof GLOBAL_LAYERS
export type LocalLayer = keyof typeof LOCAL_LAYERS
