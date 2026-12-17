import { FileText, Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../primitives/actions/button'
import { Range } from '../shared/range'
import type { UploadItem } from './queue'

export const uploadStateLabels: Record<UploadItem['state'], string> = {
  local: 'Выбран', queued: 'В очереди', sending: 'Отправка', paused: 'Пауза',
  cancelled: 'Отменён', error: 'Ошибка', done: 'Готов',
}

export function useObjectUrl(file?: File) {
  const [entry, setEntry] = useState<{ file: File; url: string }>()
  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    let active = true
    queueMicrotask(() => { if (active) setEntry({ file, url }) })
    return () => { active = false; URL.revokeObjectURL(url) }
  }, [file])
  return entry?.file === file ? entry?.url : undefined
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} Б`
  const units = ['КБ', 'МБ', 'ГБ']
  let value = bytes / 1024
  let index = 0
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024
    index++
  }
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)} ${units[index]}`
}

function clock(seconds: number) {
  const value = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`
}

function useWaveform(file: File | undefined, src: string | undefined, bytes: number) {
  const [wave, setWave] = useState<{ source: File | string; peaks: number[] }>()
  useEffect(() => {
    const source = file ?? src
    if (!source || bytes > 20 * 1024 * 1024 || !window.AudioContext) return
    if (!file && src) {
      try { if (new URL(src, document.baseURI).origin !== location.origin) return } catch { return }
    }
    let cancelled = false
    const abort = new AbortController()
    let context: AudioContext
    try { context = new AudioContext() } catch { return }
    void (async () => {
      try {
        const data = file ? await file.arrayBuffer() : await fetch(src!, { signal: abort.signal }).then((r) => {
          if (!r.ok) throw Error('Audio unavailable')
          return r.arrayBuffer()
        })
        const buffer = await context.decodeAudioData(data)
        if (cancelled) return
        const channels = Array.from({ length: Math.min(buffer.numberOfChannels, 2) }, (_, i) =>
          buffer.getChannelData(i),
        )
        const count = 48
        const peaks = Array.from({ length: count }, (_, i) => {
          const start = Math.floor((i * buffer.length) / count)
          const end = Math.floor(((i + 1) * buffer.length) / count)
          let peak = 0
          for (const channel of channels)
            for (let j = start; j < end; j++) peak = Math.max(peak, Math.abs(channel[j]))
          return peak
        })
        const maximum = Math.max(...peaks)
        setWave({ source, peaks: maximum ? peaks.map((peak) => peak / maximum) : peaks })
      } catch {
        // Playback and seeking still work when decoding is unavailable.
      } finally {
        if (context.state !== 'closed') void context.close().catch(() => {})
      }
    })()
    return () => {
      cancelled = true
      abort.abort()
      if (context.state !== 'closed') void context.close().catch(() => {})
    }
  }, [file, src, bytes])
  return wave?.source === (file ?? src) ? wave?.peaks : undefined
}

export function InlineAudio({
  src,
  file,
  name,
  bytes,
  active,
  onPlay,
}: {
  src?: string
  file?: File
  name: string
  bytes: number
  active: boolean
  onPlay: () => void
}) {
  const audio = useRef<HTMLAudioElement>(null)
  const resolvingDuration = useRef(false)
  const peaks = useWaveform(file, src, bytes)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState(false)
  useEffect(() => {
    if (!active) audio.current?.pause()
  }, [active])
  const fraction = duration ? Math.min(1, time / duration) : 0
  return (
    <div className="ui-attachment-audio" data-playing={playing}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget
          if (Number.isFinite(el.duration)) setDuration(el.duration)
          else if (el.duration === Infinity) {
            resolvingDuration.current = true
            el.currentTime = 1e10
          }
        }}
        onDurationChange={(e) => {
          const el = e.currentTarget
          if (Number.isFinite(el.duration)) {
            setDuration(el.duration)
            if (resolvingDuration.current) {
              resolvingDuration.current = false
              el.currentTime = 0
            }
          }
        }}
        onTimeUpdate={(e) => { if (!resolvingDuration.current) setTime(e.currentTarget.currentTime) }}
        onPlay={() => { setError(false); setPlaying(true); onPlay() }}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setTime(0) }}
        onError={() => { setError(true); setPlaying(false) }}
      />
      <Button
        size="icon-sm"
        variant="neutral"
        disabled={!src}
        aria-label={`${playing ? 'Пауза' : 'Воспроизвести'}: ${name}`}
        onClick={() => {
          const el = audio.current
          if (!el) return
          if (el.paused) void el.play().catch(() => setError(true))
          else el.pause()
        }}
      >{playing ? <Pause /> : <Play />}</Button>
      <span className="ui-attachment-time">{clock(time)}</span>
      <div className="ui-attachment-timeline">
        {peaks && (
          <svg aria-hidden="true" viewBox="0 0 240 32" preserveAspectRatio="none">
            {peaks.map((peak, i) => {
              const height = Math.max(2, Math.min(30, peak * 30))
              return <rect className="ui-wave-bar" key={i} style={{ animationDelay: `${-(i % 9) * 0.11}s` }} x={i * 5 + 1} y={(32 - height) / 2} width="2.5" height={height} rx="1.25"
                fill={i / peaks.length < fraction ? 'var(--color-accent)' : 'var(--color-text-muted)'} />
            })}
          </svg>
        )}
        <Range
          aria-label={`Позиция: ${name}`}
          min={0} max={duration || 1} step={0.1} value={Math.min(time, duration || 1)}
          disabled={!duration}
          className={peaks ? 'ui-attachment-wave-range' : undefined}
          onChange={(e) => {
            if (audio.current) audio.current.currentTime = +e.target.value
            setTime(+e.target.value)
          }}
        />
      </div>
      <span className="ui-attachment-time">{clock(duration)}</span>
      {error && <span role="status">Не удалось воспроизвести</span>}
    </div>
  )
}

export function AttachmentPreview({ src, name, mime, bytes }: {
  src?: string; name: string; mime: string; bytes: number
}) {
  if (src && mime.startsWith('image/')) return <img onLoad={({ currentTarget: el }) => el.style.setProperty('--media-ratio', String(el.naturalWidth / el.naturalHeight))} className="ui-attachment-preview" src={src} alt={name} />
  if (src && mime.startsWith('video/'))
    return <video onLoadedMetadata={({ currentTarget: el }) => el.style.setProperty('--media-ratio', String(el.videoWidth / el.videoHeight))} className="ui-attachment-preview" src={src} controls playsInline aria-label={name} />
  if (src && mime.startsWith('audio/')) return <audio src={src} controls aria-label={name} />
  return (
    <div className="ui-attachment-details">
      <FileText aria-hidden="true" />
      <strong>{name}</strong>
      <span>{mime || 'Файл'} · {formatBytes(bytes)}</span>
      {src && <a className="ui-attachment-download" href={src} download={name}>Скачать</a>}
    </div>
  )
}
