import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../primitives/actions/button'
import { Range } from '../shared/range'
import type { NormalPoint } from '../SelectionArea'

// Only visual events are accepted. Input values and arbitrary payloads are intentionally excluded.
export type ReplayEvent = { at: number; kind: 'move' | 'click'; x: number; y: number }
  | { at: number; kind: 'scroll'; x: number; y: number }
export type ReplayFrame = { at: number; src: string; alt: string }
export type EventReplayProps = {
  events: readonly ReplayEvent[]; frames: readonly ReplayFrame[]; duration: number
  renderFrame?: (time: number, scroll: NormalPoint) => ReactNode
}
export function EventReplay({ events, frames, duration, renderFrame }: EventReplayProps) {
  const scrollView = useRef<HTMLDivElement>(null)
  const [time, setTime] = useState(0)
  const [playing, play] = useState(false)
  const [speed, setSpeed] = useState(1)
  const end = Math.max(0, Number.isFinite(duration) ? duration : 0)
  useEffect(() => {
    if (!playing) return
    let frame = 0, last = performance.now()
    const tick = (now: number) => {
      const elapsed = (now - last) * speed
      last = now
      setTime(t => Math.min(end, t + elapsed))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, speed, end])
  useEffect(() => { if (time >= end && playing) queueMicrotask(() => play(false)) }, [time, end, playing])
  const prior = events.filter(e => Number.isFinite(e.at) && e.at <= time).slice().sort((a, b) => a.at - b.at)
  const cursor = prior.filter(e => e.kind !== 'scroll').at(-1)
  const scroll = prior.filter(e => e.kind === 'scroll').at(-1) ?? { x: 0, y: 0 }
  useEffect(() => {
    const view = scrollView.current
    if (!view || renderFrame) return
    view.scrollLeft = Math.max(0, Math.min(1, scroll.x)) * (view.scrollWidth - view.clientWidth)
    view.scrollTop = Math.max(0, Math.min(1, scroll.y)) * (view.scrollHeight - view.clientHeight)
  }, [scroll.x, scroll.y, renderFrame])
  const frame = frames.filter(f => f.at <= time).slice().sort((a, b) => a.at - b.at).at(-1)
  return <section className="ui-replay" aria-label="Воспроизведение событий">
    <div className="ui-replay-stage">
      <div className="ui-replay-scroll" ref={scrollView} tabIndex={0} role="region" aria-label="Область воспроизведения">
        {renderFrame ? renderFrame(time, scroll) : frame && <img src={frame.src} alt={frame.alt} />}
      </div>
      {cursor && <span className="ui-replay-cursor" data-click={cursor.kind === 'click' && time - cursor.at < 400}
        style={{ left: Math.max(0, Math.min(1, cursor.x)) * 100 + '%', top: Math.max(0, Math.min(1, cursor.y)) * 100 + '%' }} aria-hidden="true">➤</span>}
    </div>
    <div className="ui-step-actions">
      <Button variant="neutral" disabled={!end} onClick={() => { if (time >= end) setTime(0); play(!playing) }}>{playing ? 'Пауза' : 'Воспроизвести'}</Button>
      <Range aria-label="Время воспроизведения" min={0} max={end || 1} value={time} onChange={e => setTime(+e.target.value)} />
      <span>{Math.floor(time / 1000)} с</span>
      <select aria-label="Скорость" value={speed} onChange={e => setSpeed(+e.target.value)}>
        {[0.5, 1, 1.5, 2].map(n => <option key={n} value={n}>{n}×</option>)}
      </select>
    </div>
  </section>
}
