import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
export type Cue = 'confirm' | 'error' | 'toggle'
type Sound = { play: (name: Cue, preview?: boolean) => void }
const context = createContext<Sound>({ play: () => {} })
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
  useEffect(
    () => () => {
      clip.current?.pause()
      void audio.current?.close()
      audio.current = null
    },
    [enabled],
  )
  function play(name: Cue, preview = false) {
    if (!enabled && !preview) return
    const level = Math.min(1, Math.max(0, volume))
    if (!level || typeof window === 'undefined') return
    clip.current?.pause()
    const src = theme[name]
    if (src) {
      const a = new Audio(src)
      clip.current = a
      a.volume = level
      void a.play().catch(() => {})
      return
    }
    if (!window.AudioContext) return
    const ctx = (audio.current ??= new AudioContext())
    void ctx.resume().catch(() => {})
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime
    const hz = { confirm: 620, error: 220, toggle: 410 }[name]
    osc.frequency.setValueAtTime(hz, t)
    osc.frequency.exponentialRampToValueAtTime(hz * (name === 'confirm' ? 1.5 : 0.65), t + 0.09)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(level * 0.25, t + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(t + 0.13)
  }
  return <context.Provider value={{ play }}>{children}</context.Provider>
}
export const motion = {
  press: 'var(--duration-press)',
  release: 'var(--duration-release)',
  select: 'var(--duration-capsule)',
  enter: 'var(--duration-base)',
  exit: 'var(--duration-fast)',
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
  function tick(now: number) {
    const dt = Math.min(0.032, (now - t) / 1000)
    t = now
    v += ((to - x) * stiffness - v * damping) * dt
    x += v * dt
    if (media.matches || Math.abs(x - to) + Math.abs(v) < 0.001) {
      update(to)
      return
    }
    update(x)
    frame = requestAnimationFrame(tick)
  }
  tick(t)
  return () => cancelAnimationFrame(frame)
}
