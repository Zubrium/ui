import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
export type Cue = 'confirm' | 'error' | 'toggle'
type Sound = {
  play: (name: Cue, preview?: boolean) => void
  enabled: boolean
  volume: number
}
const context = createContext<Sound>({
  play: () => {},
  enabled: false,
  volume: 0,
})
const announcements: Record<Cue, string> = {
  confirm: 'Действие выполнено',
  error: 'Произошла ошибка',
  toggle: 'Настройка переключена',
}
export const useSound = () => useContext(context)
export function SoundProvider({
  enabled = false,
  volume = 0.35,
  theme = {},
  children,
}: {
  enabled?: boolean
  volume?: number
  theme?: Partial<Record<Cue, string>>
  children: ReactNode
}) {
  const audio = useRef<AudioContext | null>(null)
  const clip = useRef<HTMLAudioElement | null>(null)
  const oscillator = useRef<OscillatorNode | null>(null)
  const [announcement, announce] = useState('')
  const announcementFrame = useRef(0)
  const unlocked = useRef(false)
  useEffect(() => {
    const unlock = (event: Event) => {
      if (event.isTrusted) unlocked.current = true
    }
    window.addEventListener('pointerdown', unlock, true)
    window.addEventListener('keydown', unlock, true)
    return () => {
      window.removeEventListener('pointerdown', unlock, true)
      window.removeEventListener('keydown', unlock, true)
    }
  }, [])
  useEffect(
    () => () => {
      clip.current?.pause()
      try {
        oscillator.current?.stop()
      } catch {
        /* Already stopped. */
      }
      oscillator.current = null
      clip.current = null
      void audio.current?.close().catch(() => {})
      audio.current = null
    },
    [enabled],
  )
  useEffect(() => () => cancelAnimationFrame(announcementFrame.current), [])
  function play(name: Cue, preview = false) {
    announce('')
    cancelAnimationFrame(announcementFrame.current)
    announcementFrame.current = requestAnimationFrame(() => announce(announcements[name]))
    if (
      (!enabled && !preview) ||
      !unlocked.current ||
      (preview && 'userActivation' in navigator && !navigator.userActivation.isActive)
    )
      return
    const level = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0
    if (!level || typeof window === 'undefined') return
    try {
      clip.current?.pause()
      try {
        oscillator.current?.stop()
      } catch {
        /* Already stopped. */
      }
      oscillator.current = null
      const src = theme[name]
      if (src) {
        const a = new Audio(src)
        clip.current = a
        a.volume = level
        a.currentTime = 0
        void a.play().catch(() => {})
        return
      }
      if (!window.AudioContext) return
      const ctx = (audio.current ??= new AudioContext())
      void ctx.resume().catch(() => {})
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = ctx.currentTime
      oscillator.current = osc
      osc.onended = () => {
        if (oscillator.current === osc) oscillator.current = null
      }
      const hz = { confirm: 620, error: 220, toggle: 410 }[name]
      osc.frequency.setValueAtTime(hz, t)
      osc.frequency.exponentialRampToValueAtTime(hz * (name === 'confirm' ? 1.5 : 0.65), t + 0.09)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(level * 0.25, t + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(t + 0.13)
    } catch {
      // Audio may be disabled by the embedding browser.
      return
    }
  }
  return (
    <context.Provider
      value={{
        play,
        enabled,
        volume: Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0,
      }}
    >
      {children}
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </context.Provider>
  )
}
export const motion = {
  press: 'var(--duration-press)',
  release: 'var(--duration-release)',
  select: 'var(--duration-select)',
  enter: 'var(--duration-enter)',
  exit: 'var(--duration-exit)',
  curves: { standard: 'var(--ease-standard)', emphasized: 'var(--ease-out)' },
}
export function spring(
  from: number,
  to: number,
  update: (value: number) => void,
  { stiffness = 260, damping = 30 } = {},
) {
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let v = 0,
    x = from,
    t = performance.now(),
    frame = 0
  let cancelled = false
  const finish = () => {
    if (cancelled) return
    cancelled = true
    cancelAnimationFrame(frame)
    media.removeEventListener('change', onMotionChange)
    update(to)
  }
  const onMotionChange = () => {
    if (media.matches) finish()
  }
  media.addEventListener('change', onMotionChange)
  function tick(now: number) {
    if (cancelled) return
    const dt = Math.min(0.032, (now - t) / 1000)
    t = now
    v += ((to - x) * stiffness - v * damping) * dt
    x += v * dt
    if (media.matches || Math.abs(x - to) + Math.abs(v) < 0.001) {
      finish()
      return
    }
    update(x)
    frame = requestAnimationFrame(tick)
  }
  tick(t)
  return () => {
    if (cancelled) return
    cancelled = true
    cancelAnimationFrame(frame)
    media.removeEventListener('change', onMotionChange)
  }
}
