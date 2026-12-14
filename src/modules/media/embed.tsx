import { SquareArrowOutUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
export type EmbedAdapter = {
  match: (url: URL) => boolean
  resolve: (url: URL) => URL
  sandbox?: string
  allow?: string
  receive?: (message: unknown) => void
  connect?: (frame: HTMLIFrameElement, origin: string) => () => void
}
export const providers: EmbedAdapter[] = [
  {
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
}: {
  src: string
  title: string
  origins: readonly string[]
  adapters?: EmbedAdapter[]
  ratio?: number
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  let url: URL | undefined, adapter: EmbedAdapter | undefined
  try {
    const input = new URL(src)
    adapter = adapters.find((a) => a.match(input))
    url = adapter?.resolve(input) ?? input
  } catch {
    url = undefined
  }
  const allowed =
    url && url.protocol === 'https:' && origins.includes(url.origin) && !url.username && !url.password
      ? url
      : undefined
  const origin = allowed?.origin,
    href = allowed?.href
  useEffect(() => {
    const el = frame.current
    if (!el || !origin || !adapter) return
    const cleanup = adapter.connect?.(el, origin)
    function listener(e: MessageEvent) {
      if (e.source === el?.contentWindow && e.origin === origin) adapter?.receive?.(e.data)
    }
    window.addEventListener('message', listener)
    return () => {
      cleanup?.()
      window.removeEventListener('message', listener)
    }
  }, [origin, href, adapter])
  if (!allowed || !title.trim()) return <p role="alert">Источник недоступен</p>
  return (
    <div>
      <iframe
        key={href}
        ref={frame}
        loading="lazy"
        src={href}
        title={title}
        className="w-full rounded-2xl"
        style={{ aspectRatio: ratio }}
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
