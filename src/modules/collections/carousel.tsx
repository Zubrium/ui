import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState, useRef, type ReactNode } from 'react'
import useEmbla from 'embla-carousel-react'
import { Button } from '../../ui/primitives/actions/button'
export type CarouselProps = {
  slides: readonly ReactNode[]
  thumbnails?: readonly ReactNode[]
  label: string
  index?: number
  onIndexChange?: (index: number) => void
  vertical?: boolean
  rtl?: boolean
  loop?: boolean
  visible?: number
  minSlideWidth?: number
  interval?: number
}
export function Carousel({
  slides,
  thumbnails,
  label,
  index,
  onIndexChange,
  vertical = false,
  rtl = false,
  loop = false,
  visible = 1,
  minSlideWidth,
  interval = 0,
}: CarouselProps) {
  const container = useRef<HTMLElement>(null)
  const [capacity, measure] = useState(Infinity)
  useEffect(() => {
    const el = container.current
    if (!el || !minSlideWidth || vertical) return
    const resize = new ResizeObserver(([entry]) =>
      measure(Math.max(1, Math.floor(entry.contentRect.width / minSlideWidth))),
    )
    resize.observe(el)
    return () => resize.disconnect()
  }, [minSlideWidth, vertical])
  const [viewport, api] = useEmbla({
    axis: vertical ? 'y' : 'x',
    direction: rtl ? 'rtl' : 'ltr',
    loop,
    align: 'start',
    startIndex: Math.max(0, Math.min(index ?? 0, slides.length - 1)),
    inViewThreshold: 0.51,
  })
  const syncing = useRef(false)
  const [active, set] = useState(index ?? 0)
  const [count, snaps] = useState(0)
  const [shown, show] = useState<number[]>([0])
  const [running, play] = useState(!!interval)
  useEffect(() => {
    if (!api) return
    const update = () => {
      set(api.selectedScrollSnap())
      show(api.slidesInView())
      snaps(api.scrollSnapList().length)
    }
    const selected = () => {
      update()
      if (!syncing.current && index !== api.selectedScrollSnap()) onIndexChange?.(api.selectedScrollSnap())
    }
    api.on('select', selected).on('reInit', update).on('slidesInView', update)
    update()
    return () => {
      api.off('select', selected).off('reInit', update).off('slidesInView', update)
    }
  }, [api, onIndexChange, index])
  useEffect(() => {
    if (index === undefined || !count || !api) return
    const target = Math.min(count - 1, Math.max(0, Math.trunc(index)))
    if (target === active) return
    syncing.current = true
    try {
      api.scrollTo(target, true)
    } finally {
      syncing.current = false
    }
  }, [index, active, count, api])
  useEffect(() => {
    if (!api || !running || interval <= 0 || !Number.isFinite(interval)) return
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const stop = () => {
      if (document.hidden || mq.matches) play(false)
    }
    stop()
    const t = setInterval(() => {
      if (!document.hidden && !mq.matches) {
        if (api.canScrollNext()) api.scrollNext()
        else play(false)
      }
    }, interval)
    document.addEventListener('visibilitychange', stop)
    mq.addEventListener('change', stop)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', stop)
      mq.removeEventListener('change', stop)
    }
  }, [api, running, interval])
  function go(i: number) {
    play(false)
    api?.scrollTo(i, matchMedia('(prefers-reduced-motion: reduce)').matches)
  }
  return (
    <section
      ref={container}
      aria-label={label}
      aria-roledescription="Карусель"
      dir={rtl ? 'rtl' : 'ltr'}
      onFocus={(e) => {
        if (!(e.target as Element).closest('[data-playback]')) play(false)
      }}
      onPointerDown={(e) => {
        if (!(e.target as Element).closest('[data-playback]')) play(false)
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget.querySelector('[data-viewport]')) return
        if (e.key === (vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight')) go(active + 1)
        else if (e.key === (vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft')) go(active - 1)
        else if (e.key === 'Home') go(0)
        else if (e.key === 'End') go(count - 1)
        else return
        e.preventDefault()
      }}
    >
      <div
        ref={viewport}
        data-viewport=""
        role="group"
        aria-label={label}
        tabIndex={0}
        className="ui-focus overflow-hidden rounded-2xl"
      >
        <div className={vertical ? 'flex flex-col h-80 touch-pan-x' : 'flex touch-pan-y'}>
          {slides.map((slide, i) => (
            <div
              key={i}
              role="group"
              aria-label={String(i + 1) + ' / ' + slides.length}
              inert={!shown.includes(i)}
              style={{
                flex:
                  '0 0 ' +
                  100 /
                    Math.max(
                      1,
                      Math.min(visible, slides.length, minSlideWidth && !vertical ? capacity : Infinity),
                    ) +
                  '%',
                minWidth: 0,
                minHeight: 0,
              }}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
      {count > 1 && (
        <div className="ui-tools justify-center mt-3">
          <Button
            variant="ghost"
            disabled={!api?.canScrollPrev()}
            onClick={() => go(active - 1)}
            size="icon-sm"
            title="Назад"
            aria-label="Назад"
          >
            <ChevronLeft aria-hidden="true" />
            <span className="sr-only">Назад</span>
          </Button>
          {Array.from({ length: count }, (_, i) => (
            <Button
              key={i}
              size="icon-sm"
              className={thumbnails?.[i] ? undefined : 'ui-dot'}
              aria-label={'Слайд ' + (i + 1)}
              variant="ghost"
              aria-pressed={i === active}
              onClick={() => go(i)}
            >
              {thumbnails?.[i] ?? <i />}
            </Button>
          ))}
          <Button
            variant="ghost"
            disabled={!api?.canScrollNext()}
            onClick={() => go(active + 1)}
            size="icon-sm"
            title="Далее"
            aria-label="Далее"
          >
            <ChevronRight aria-hidden="true" />
            <span className="sr-only">Далее</span>
          </Button>
          {!!interval && (
            <Button variant="neutral" data-playback="" onClick={() => play(!running)}>
              {running ? 'Пауза' : 'Старт'}
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
