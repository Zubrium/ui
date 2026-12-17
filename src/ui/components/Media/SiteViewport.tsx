import { useEffect, useRef, useState } from 'react'
import { Button } from '../../primitives/actions/button'
import { Embed, type EmbedAdapter } from './embed'

export type ViewportMode = 'desktop' | 'tablet' | 'mobile'
export type ViewportSize = { width: number; height: number }
export type SiteViewportProps = {
  src: string; title: string; origins: readonly string[]
  mode?: ViewportMode; onModeChange?: (mode: ViewportMode) => void
  sizes?: Partial<Record<ViewportMode, ViewportSize>>
  zoom?: number
  /** Optional trusted adapter with an explicit event allowlist and receiver. */
  bridge?: EmbedAdapter
}
const defaults: Record<ViewportMode, ViewportSize> = {
  desktop: { width: 1280, height: 800 }, tablet: { width: 768, height: 1024 }, mobile: { width: 390, height: 844 },
}
export function SiteViewport(props: SiteViewportProps) {
  return <ViewportSession key={props.src} {...props} />
}
function ViewportSession({ src, title, origins, mode = 'desktop', onModeChange, sizes, zoom = 1, bridge }: SiteViewportProps) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const [localMode, setMode] = useState<ViewportMode>()
  const selected = onModeChange ? mode : localMode ?? mode
  const size = sizes?.[selected] ?? defaults[selected]
  const w = Math.max(1, Number.isFinite(size.width) ? size.width : defaults[selected].width)
  const h = Math.max(1, Number.isFinite(size.height) ? size.height : defaults[selected].height)
  const scale = Math.min(1, width / w || 1) * Math.max(0.25, Math.min(2, Number.isFinite(zoom) ? zoom : 1))
  useEffect(() => {
    if (!box.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])
  let allowed = false
  try { const url = new URL(src); allowed = url.protocol === 'https:' && !url.username && !url.password && origins.includes(url.origin) && !!title.trim() } catch { /* Invalid URL */ }
  if (!allowed) return <p role="alert">Источник недоступен</p>
  return <section className="ui-site-viewport">
    <div className="ui-step-actions">{(['desktop', 'tablet', 'mobile'] as const).map(m =>
      <Button key={m} size="sm" variant={selected === m ? 'secondary' : 'neutral'}
        aria-pressed={selected === m} onClick={() => { setMode(m); onModeChange?.(m) }}>{m}</Button>)}</div>
    <div ref={box} className="ui-site-window">
      <div className="ui-site-size" style={{ width: w * scale, height: h * scale }}>
        <div className="ui-site-frame" style={{ width: w, height: h, transform: `scale(${scale})` }}>
          <Embed key={src + selected} src={src} title={title} origins={origins}
            adapters={bridge ? [bridge] : []} ratio={w / h}
            onFrameLoad={() => setStatus('loaded')} onFrameError={() => setStatus('error')} />
        </div>
      </div>
    </div>
    {status === 'loading' && <p role="status">Загрузка страницы…</p>}
    {status === 'error' && <p role="alert">Не удалось загрузить страницу.</p>}
    {status === 'loaded' && <small>Если страница пуста, сайт может запрещать встраивание.</small>}
  </section>
}
