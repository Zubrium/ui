import { AudioWaveform } from '../AudioWaveform'
import { Range } from '../shared/range'
import { Music2, Play, Pause, SkipBack, SkipForward, PictureInPicture2, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { Button } from '../../primitives/actions/button'
import { Photo } from './photo'
import { Embed } from './embed'
import { VariantPhoto, type ImageVariants, type PhotoVariantRequest } from './photo'
import type { PhotoProps } from '../shared/contracts'
import { omitProps } from '../shared/omit'
export type Track = {
  id: string
  src: string
  title: string
  version?: string
  waveform?: readonly number[]
  poster?: string
  captions?: { src: string; lang: string; label: string }[]
  transcript?: string
}
export type PositionStore = {
  read: (key: string) => Promise<number | undefined>
  save: (key: string, time: number | null) => void | Promise<void>
}
async function persistPosition(store: PositionStore | undefined, key: string, value: number | null) {
  try {
    await store?.save(key, value)
  } catch {
    // Storage may be unavailable in private browsing.
  }
}
function canSeek(el: HTMLMediaElement, time: number) {
  for (let i = 0; i < el.seekable.length; i++)
    if (time >= el.seekable.start(i) && time <= el.seekable.end(i)) return true
  return false
}
export type PlaybackControls = {
  element: HTMLMediaElement | null
  current: Track
  playing: boolean
  toggle: () => void
  select: (index: number) => void
}
export type MediaPlaybackProps = {
  tracks: readonly Track[]
  positions?: PositionStore
  repeat?: 'one' | 'all' | 'none'
  controls?: (args: PlaybackControls) => ReactNode
}
function Player({ tracks, positions, repeat = 'none', controls, kind }: MediaPlaybackProps & { kind: 'audio' | 'video' }) {
  const [id, choose] = useState<string>()
  const current = tracks.find((t) => t.id === id) ?? tracks[0]
  const [auto, start] = useState<string>()
  if (!current) return <p role="status">Нет записей</p>
  return (
    <Transport
      key={JSON.stringify([current.id, current.src, current.version])}
      {...{ current, tracks, positions, repeat, controls, kind, auto: current.id === auto }}
      select={(i, play = false) => {
        if (tracks[i]) {
          start(play ? tracks[i].id : undefined)
          choose(tracks[i].id)
        }
      }}
    />
  )
}
function Transport({
  current,
  tracks,
  positions,
  repeat,
  controls,
  kind: Tag,
  auto,
  select,
}: MediaPlaybackProps & {
  current: Track
  kind: 'audio' | 'video'
  auto: boolean
  select: (i: number, play?: boolean) => void
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [element, attach] = useState<HTMLVideoElement | null>(null)
  const [position, seekTo] = useState(0),
    [length, duration] = useState(0),
    [muted, mute] = useState(false)
  const clock = (v: number) => Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0')
  const [playing, set] = useState(false)
  const [failed, fail] = useState(false)
  const [status, message] = useState('Загрузка…')
  const [rate, speed] = useState(1)
  const [pip, picture] = useState(false)
  const key = JSON.stringify([current.id, current.version ?? current.src])
  const index = tracks.indexOf(current)
  const store = useRef(positions)
  useEffect(() => {
    store.current = positions
  }, [positions])
  useEffect(() => {
    const el = ref.current!
    queueMicrotask(() => attach(el))
    picture(Tag === 'video' && document.pictureInPictureEnabled && !!el.requestPictureInPicture)
    const persist = () => {
      if (!el.ended && Number.isFinite(el.duration) && el.currentTime > 0)
        void persistPosition(store.current, key, el.currentTime)
    }
    el.addEventListener('pause', persist)
    return () => {
      persist()
      el.removeEventListener('pause', persist)
      el.pause()
    }
  }, [key, Tag])
  function play() {
    void ref.current?.play().catch(() => message('Нажмите для воспроизведения'))
  }
  function toggle() {
    if (ref.current?.paused) play()
    else ref.current?.pause()
  }
  const next = index + 1 < tracks.length ? index + 1 : repeat === 'all' ? 0 : -1
  return (
    <section
      aria-label={current.title}
      className="ui-module ui-workbench ui-player"
      onKeyDown={(e) => {
        if (
          e.target !== e.currentTarget ||
          e.defaultPrevented ||
          e.nativeEvent.isComposing ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey
        )
          return
        const el = ref.current!
        if (e.key === ' ') {
          if (!e.repeat) toggle()
        } else if (['ArrowRight', 'ArrowLeft'].includes(e.key) && el.seekable.length)
          el.currentTime = Math.max(
            0,
            Math.min(el.duration, el.currentTime + (e.key === 'ArrowRight' ? 5 : -5)),
          )
        else return
        e.preventDefault()
      }}
      tabIndex={0}
    >
      <header className="ui-tools">
        {Tag === 'audio' && <Music2 size={20} />}
        <strong>{current.title}</strong>
      </header>
      <Tag
        className="w-full rounded-2xl"
        ref={ref}
        controls={!controls && Tag === 'video'}
        onTimeUpdate={(e) => seekTo(e.currentTarget.currentTime)}
        muted={muted}
        preload="metadata"
        playsInline
        poster={Tag === 'video' ? current.poster : undefined}
        src={current.src}
        onPlaying={() => {
          set(true)
          message('')
        }}
        onPause={() => set(false)}
        onWaiting={() => message('Загрузка…')}
        onCanPlay={() => message('')}
        onError={() => {
          fail(true)
          message('Ошибка воспроизведения')
        }}
        onLoadedMetadata={async (e) => {
          const el = e.currentTarget
          message('')
          duration(Number.isFinite(el.duration) ? el.duration : 0)
          el.playbackRate = rate
          if (positions && Number.isFinite(el.duration)) {
            const t = await Promise.resolve()
              .then(() => positions.read(key))
              .catch(() => undefined)
            if (el !== ref.current || store.current !== positions || !el.paused) return
            if (t && t > 0 && t < el.duration && canSeek(el, t) && el.currentTime === 0) el.currentTime = t
          }
          if (auto) play()
        }}
        onEnded={() => {
          void persistPosition(positions, key, null)
          if (repeat === 'one' || next === index) {
            ref.current!.currentTime = 0
            play()
          } else if (next >= 0) select(next, true)
        }}
      >
        {current.captions?.map((c) => (
          <track key={c.src} kind="captions" src={c.src} srcLang={c.lang} label={c.label} />
        ))}
      </Tag>
      <span role="status">{status}</span>
      {failed && (
        <Button
          variant="neutral"
          onClick={() => {
            fail(false)
            message('Загрузка…')
            ref.current?.load()
          }}
        >
          Повторить
        </Button>
      )}
      {controls ? (
        controls({
          current,
          element,
          playing,
          toggle: () => {
            if (element?.paused) void element.play().catch(() => message('Нажмите для воспроизведения'))
            else element?.pause()
          },
          select,
        })
      ) : (
        <>
          {Tag === 'audio' && (
            <div className="ui-timeline">
              <small>{clock(position)}</small>
              {current.waveform?.length ? <div className="ui-media-wave">
                <AudioWaveform peaks={current.waveform} progress={length ? position / length : 0} state={playing ? 'playing' : 'paused'} />
                <Range min={0} step={0.1} max={length || 1} disabled={!length}
                  aria-label="Позиция" aria-valuetext={clock(position)} value={position}
                  onChange={e => { if (ref.current) ref.current.currentTime = +e.target.value; seekTo(+e.target.value) }} />
              </div> : <Range
                min={0}
                step={0.1}
                max={length}
                disabled={!length}
                aria-label="Позиция"
                aria-valuetext={clock(position)}
                value={position}
                onChange={(e) => {
                  ref.current!.currentTime = +e.target.value
                  seekTo(+e.target.value)
                }}
              />}
              <small>{clock(length)}</small>
            </div>
          )}
          <div className="ui-tools">
            <Button
              size="icon"
              aria-label={playing ? 'Пауза' : 'Старт'}
              title={playing ? 'Пауза' : 'Старт'}
              onClick={toggle}
            >
              {playing ? <Pause /> : <Play />}
            </Button>
            {tracks.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  disabled={!index}
                  onClick={() => select(index - 1, playing)}
                  size="icon-sm"
                  title="Назад"
                  aria-label="Назад"
                >
                  <SkipBack aria-hidden="true" />
                  <span className="sr-only">Назад</span>
                </Button>
                <select
                  aria-label="Записи"
                  value={index}
                  onChange={(e) => select(Number(e.target.value), playing)}
                >
                  {tracks.map((t, i) => (
                    <option key={t.id} value={i}>
                      {t.title}
                    </option>
                  ))}
                </select>
                <Button
                  variant="ghost"
                  disabled={next < 0}
                  onClick={() => select(next, playing)}
                  size="icon-sm"
                  title="Далее"
                  aria-label="Далее"
                >
                  <SkipForward aria-hidden="true" />
                  <span className="sr-only">Далее</span>
                </Button>
              </>
            )}
            <span className="ms-auto" />
            {Tag === 'audio' && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={muted ? 'Включить звук' : 'Выключить звук'}
                onClick={() => mute(!muted)}
              >
                {muted ? <VolumeX /> : <Volume2 />}
              </Button>
            )}
            <select
              aria-label="Скорость"
              value={rate}
              onChange={(e) => {
                ref.current!.playbackRate = Number(e.target.value)
                speed(Number(e.target.value))
              }}
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((n) => (
                <option key={n} value={n}>
                  {n}×
                </option>
              ))}
            </select>
            {pip && (
              <Button
                variant="ghost"
                onClick={() => {
                  const promise = document.pictureInPictureElement
                    ? document.exitPictureInPicture()
                    : ref.current!.requestPictureInPicture()
                  void promise.catch(() => message('Режим недоступен'))
                }}
                size="icon-sm"
                title="Картинка в картинке"
                aria-label="Картинка в картинке"
              >
                <PictureInPicture2 aria-hidden="true" />
                <span className="sr-only">Картинка в картинке</span>
              </Button>
            )}
          </div>
        </>
      )}{' '}
      {current.transcript && (
        <details>
          <summary>Расшифровка</summary>
          {current.transcript}
        </details>
      )}
    </section>
  )
}
function LottiePlayer({ data, label, loop = false }: { data: object; label: string; loop?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const animation = useRef<import('lottie-web').AnimationItem | null>(null)
  const [state, set] = useState('loading')
  const [frame, seek] = useState(0)
  const [length, duration] = useState(0)
  useEffect(() => {
    let live = true
    import('lottie-web')
      .then(({ default: lottie }) => {
        if (!live || !host.current) return
        const a = lottie.loadAnimation({
          container: host.current,
          animationData: structuredClone(data),
          renderer: 'svg',
          loop,
          autoplay: false,
        })
        animation.current = a
        a.addEventListener('enterFrame', () => seek(Math.floor(a.currentFrame)))
        a.addEventListener('complete', () => set('ended'))
        a.addEventListener('data_failed', () => set('error'))
        duration(Math.max(0, a.totalFrames - 1))
        set('ready')
      })
      .catch(() => {
        if (live) set('error')
      })
    return () => {
      live = false
      animation.current?.destroy()
      animation.current = null
    }
  }, [data, loop])
  return (
    <div className="ui-module ui-workbench">
      <div role="img" aria-label={label} ref={host} />
      {state === 'error' ? (
        <p role="alert">Ошибка анимации</p>
      ) : (
        <div className="ui-tools">
          <Button
            disabled={state === 'loading'}
            onClick={() => {
              if (state === 'playing') {
                animation.current?.pause()
                set('paused')
              } else {
                if (state === 'ended') animation.current?.goToAndStop(0, true)
                animation.current?.play()
                set('playing')
              }
            }}
          >
            {state === 'playing' ? 'Пауза' : 'Старт'}
          </Button>
          <Range
            aria-label="Кадр"

            min={0}
            max={length}
            value={frame}
            onChange={(e) => {
              animation.current?.goToAndStop(Number(e.target.value), true)
              set('paused')
            }}
          />
          <select
            aria-label="Скорость"
            defaultValue="1"
            onChange={(e) => animation.current?.setSpeed(Number(e.target.value))}
          >
            {[0.5, 1, 1.5, 2].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  )
}
export type MediaImageProps = PhotoProps & {
  kind: 'image'
  variants?: { asset: PhotoVariantRequest; load: ImageVariants }
  className?: string
  style?: CSSProperties
  retryLabel?: string
}
export type MediaProps =
  | ({ kind: 'video' | 'audio' } & MediaPlaybackProps)
  | ({ kind: 'animation'; data: object; label: string; loop?: boolean })
  | MediaImageProps
  | ({ kind: 'embed' } & ComponentProps<typeof Embed>)

export function Media(props: MediaProps) {
  switch (props.kind) {
    case 'image': {
      const { variants } = props
      const photo = omitProps(props, ['kind', 'variants'])
      return variants
        ? <VariantPhoto asset={variants.asset} load={variants.load} photo={photo} />
        : <Photo {...photo} />
    }
    case 'embed': {
      const embedProps = omitProps(props, ['kind'])
      return <Embed {...embedProps} />
    }
    case 'animation':
      return <LottiePlayer data={props.data} label={props.label} loop={props.loop} />
    case 'audio':
    case 'video': {
      const playback = omitProps(props, ['kind'])
      const kind = props.kind
      return <Player {...playback} kind={kind} />
    }
  }
}
