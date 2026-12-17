import { SquareArrowOutUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
export type EmbedAdapter = {
  kind?: 'page' | 'youtube' | 'vimeo' | 'document' | 'map' | 'app'
  events?: readonly string[]
  match: (url: URL) => boolean
  resolve: (url: URL) => URL
  sandbox?: string
  allow?: string
  receive?: (message: unknown) => void
  connect?: (frame: HTMLIFrameElement, origin: string) => () => void
}
export function embedProvider(
  kind: 'page' | 'document' | 'map' | 'app',
  origin: string,
  options: Omit<EmbedAdapter, 'kind' | 'match' | 'resolve'> = {},
): EmbedAdapter {
  const target = new URL(origin)
  if (target.protocol !== 'https:' || target.origin !== origin) throw Error('Expected HTTPS origin')
  return { ...options, kind, match: (url) => url.origin === origin, resolve: (url) => url }
}
export const providers: EmbedAdapter[] = [
  {
    kind: 'youtube',
    match: (u) => ['youtube.com', 'www.youtube.com', 'youtu.be'].includes(u.hostname),
    resolve: (u) =>
      new URL(
        'https://www.youtube-nocookie.com/embed/' +
          encodeURIComponent(u.searchParams.get('v') || u.pathname.split('/').pop() || ''),
      ),
    sandbox: 'allow-scripts allow-same-origin allow-presentation',
    allow: 'fullscreen; picture-in-picture',
  },
  {
    kind: 'vimeo',
    match: (u) => u.hostname === 'vimeo.com',
    resolve: (u) =>
      new URL('https://player.vimeo.com/video/' + encodeURIComponent(u.pathname.split('/').pop() || '')),
    sandbox: 'allow-scripts allow-same-origin allow-presentation',
    allow: 'fullscreen; picture-in-picture',
  },
]
export function Embed({
  src,
  title,
  origins,
  adapters = providers,
  ratio = 16 / 9,
  onFrameLoad,
  onFrameError,
}: {
  src: string
  title: string
  origins: readonly string[]
  adapters?: EmbedAdapter[]
  ratio?: number
  onFrameLoad?: () => void
  onFrameError?: () => void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  let url: URL | undefined, adapter: EmbedAdapter | undefined
  try {
    const input = new URL(src)
    if (input.protocol !== 'https:' || input.username || input.password) throw Error('Invalid source')
    adapter = adapters.find((a) => a.match(input))
    url = adapter?.resolve(input) ?? input
  } catch {
    url = undefined
  }
  const allowed =
    url && url.protocol === 'https:' && origins.includes(url.origin) && !url.username && !url.password
      ? url
      : undefined
  const origin = title.trim() ? allowed?.origin : undefined,
    href = allowed?.href
  useEffect(() => {
    const el = frame.current
    if (!el || !origin || !adapter) return
    const cleanup = adapter.connect?.(el, origin)
    function listener(e: MessageEvent) {
      if (!el?.contentWindow || e.source !== el.contentWindow || e.origin !== origin) return
      const type = e.data?.type ?? e.data?.event
      if (typeof type === 'string' && adapter?.events?.includes(type)) adapter.receive?.(e.data)
    }
    window.addEventListener('message', listener)
    return () => {
      window.removeEventListener('message', listener)
      cleanup?.()
    }
  }, [origin, href, adapter])
  if (!allowed || !title.trim()) return <p role="alert">Источник недоступен</p>
  return (
    <div>
      <iframe
        key={href}
        ref={frame}
        loading="lazy"
        onLoad={onFrameLoad}
        onError={onFrameError}
        src={href}
        title={title}
        className="w-full rounded-2xl"
        style={{ aspectRatio: Number.isFinite(ratio) && ratio > 0 ? ratio : 16 / 9 }}
        allow={adapter?.allow ?? ''}
        sandbox={adapter?.sandbox ?? ''}
        referrerPolicy="no-referrer"
      />
      <a href={href} className="underline" target="_blank" rel="noopener noreferrer">
        Открыть отдельно
      </a>
    </div>
  )
}
export function ExternalView(props: Parameters<typeof Embed>[0]) {
  const [show, set] = useState(false)
  return show ? (
    <Embed {...props} />
  ) : (
    <button type="button" className="ui-focus ui-external" onClick={() => set(true)}>
      <SquareArrowOutUpRight size={20} />
      {props.title}
    </button>
  )
}
