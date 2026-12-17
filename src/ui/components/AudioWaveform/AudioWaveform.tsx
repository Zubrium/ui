import { useEffect, useRef, useState } from 'react'

export type AudioWaveformProps = {
  peaks?: readonly number[]
  level?: number
  progress?: number
  state?: 'recording' | 'playing' | 'paused' | 'preview'
  className?: string
}

/** Decorative waveform. Playback controls and accessible time labels belong to the caller. */
export function AudioWaveform({ peaks, level = 0, progress = 0, state = 'preview', className }: AudioWaveformProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(32)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.ResizeObserver) return
    const observer = new ResizeObserver(([entry]) => {
      setCount(Math.max(8, Math.min(120, Math.floor(entry.contentRect.width / 5))))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const value = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0
  const loudness = Number.isFinite(level) ? Math.max(0, Math.min(1, level)) : 0
  return <div ref={ref} className={['ui-audio-waveform', className].filter(Boolean).join(' ')}
    data-state={state} aria-hidden="true">
    <svg viewBox={`0 0 ${count * 5} 32`} preserveAspectRatio="none">
      {Array.from({ length: count }, (_, i) => {
        const sample = peaks?.length ? peaks[Math.min(peaks.length - 1, Math.floor(i * peaks.length / count))] : 0
        const amplitude = (state === 'recording' || (state === 'paused' && !peaks && level > 0)) ? loudness * (0.25 + ((i * 13) % 17) / 22) : Math.max(0, Math.min(1, sample || 0))
        const height = Math.max(2.5, amplitude * 30)
        return <rect key={i} x={i * 5 + 1} y={(32 - height) / 2} width="2.5" height={height} rx="1.25"
          data-played={state === 'recording' || (!peaks && level > 0) || i / count < value} />
      })}
    </svg>
  </div>
}
