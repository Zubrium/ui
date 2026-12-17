import { AudioWaveform } from '../AudioWaveform'
import { Camera, Mic, Monitor, Video, Pause, Play, Square, X, Circle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../primitives/actions/button'

export type CaptureKind = 'photo' | 'audio' | 'video' | 'screen'
export function MediaCapture({
  onFile,
  maxSeconds = 120,
  initialKind,
  onCancel,
  videoAudio = true,
  quality = 720,
}: {
  onFile: (f: File) => void
  maxSeconds?: number
  videoAudio?: boolean
  quality?: 480 | 720 | 1080
  onCancel?: () => void
  initialKind?: CaptureKind
}) {
  const kind = initialKind ?? 'photo'
  const [status, set] = useState('idle')
  const [failure, setFailure] = useState('')
  const [seconds, time] = useState(0)
  const [level, setLevel] = useState(0)
  const swipe = useRef<number | null>(null)
  const video = useRef<HTMLVideoElement>(null),
    stream = useRef<MediaStream | null>(null),
    rec = useRef<MediaRecorder | null>(null),
    version = useRef(0)
  function release() {
    version.current++
    if (rec.current && rec.current.state !== 'inactive') rec.current.stop()
    rec.current = null
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
  }
  useEffect(() => () => release(), [])
  useEffect(() => {
    if (status !== 'recording') return
    if (seconds >= maxSeconds) {
      rec.current?.stop()
      return
    }
    const t = setTimeout(() => time((s) => s + 1), 1000)
    return () => clearTimeout(t)
  }, [status, seconds, maxSeconds])
  function reset() {
    release()
    setFailure('')
    set('idle')
    time(0)
  }
  async function open() {
    reset()
    set('request')
    const token = version.current
    if (
      !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia ||
      (kind !== 'photo' && !window.MediaRecorder) ||
      (kind === 'screen' && !navigator.mediaDevices.getDisplayMedia)
    ) {
      setFailure('Браузер не поддерживает эту запись. Выберите файл или другой браузер.')
      set('error')
      return
    }
    try {
      const options = {}
      const tracks = await (kind === 'screen'
        ? navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : navigator.mediaDevices.getUserMedia({
            video: kind === 'audio' ? false : { ...options, height: { ideal: quality } },
            audio: kind === 'audio' ? options : kind === 'video' && videoAudio,
          }))
      if (token !== version.current) {
        tracks.getTracks().forEach((t) => t.stop())
        return
      }
      stream.current = tracks
      if (video.current) video.current.srcObject = tracks
      tracks.getTracks().forEach(
        (t) =>
          (t.onended = () => {
            if (version.current !== token) return
            if (rec.current) {
              if (rec.current.state !== 'inactive') rec.current.stop()
            } else {
              release()
              setFailure('Устройство отключено. Подключите его и повторите попытку.')
              set('error')
            }
          }),
      )
      set('ready')
      if (kind === 'audio') start()
    } catch (error) {
      if (token === version.current) {
        release()
        setFailure(typeof error === 'object' && error !== null && 'name' in error && error.name === 'NotAllowedError'
          ? 'Доступ к устройству запрещён. Разрешите доступ в настройках браузера.'
          : 'Не удалось подключить устройство. Проверьте его и повторите попытку.')
        set('error')
      }
    }
  }
  useEffect(() => {
    let mounted = true
    if (initialKind !== 'screen') queueMicrotask(() => { if (mounted) void open() })
    return () => { mounted = false; release() }
    // A new capture session mounts with a new key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (status !== 'recording' || !stream.current?.getAudioTracks().length || !window.AudioContext || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const context = new AudioContext()
    const analyser = context.createAnalyser()
    analyser.fftSize = 256
    context.createMediaStreamSource(stream.current).connect(analyser)
    const samples = new Uint8Array(analyser.fftSize)
    let frame = 0
    const tick = () => {
      analyser.getByteTimeDomainData(samples)
      const rms = Math.sqrt(samples.reduce((sum, n) => sum + ((n - 128) / 128) ** 2, 0) / samples.length)
      setLevel(Math.min(1, rms * 5))
      frame = requestAnimationFrame(tick)
    }
    void context.resume().catch(() => {})
    tick()
    return () => { cancelAnimationFrame(frame); void context.close().catch(() => {}) }
  }, [status])
  function start() {
    const token = version.current
    function finish(blob: Blob | null) {
      if (token !== version.current) return
      release()
      if (!blob?.size) {
        setFailure('Не удалось сохранить запись. Повторите попытку.')
        set('error')
        return
      }
      const subtype = blob.type.split('/')[1]?.split(';')[0] || 'webm'
      onFile(new File([blob], 'capture.' + subtype, { type: blob.type }))
    }
    try {
      if (kind === 'photo') {
        const el = video.current!,
          canvas = document.createElement('canvas')
        const side = Math.min(el.videoWidth, el.videoHeight)
        if (!side) { setFailure('Камера ещё не готова.'); return }
        canvas.width = side
        canvas.height = side
        canvas.getContext('2d')!.drawImage(el, (el.videoWidth - side) / 2, (el.videoHeight - side) / 2, side, side, 0, 0, side, side)
        canvas.toBlob(finish, 'image/png')
        return
      }
      const chunks: Blob[] = []
      const r = new MediaRecorder(stream.current!)
      rec.current = r
      r.ondataavailable = (e) => chunks.push(e.data)
      r.onstop = () => finish(new Blob(chunks, { type: r.mimeType || chunks[0]?.type }))
      r.onerror = () => finish(null)
      r.start()
      set('recording')
    } catch {
      finish(null)
    }
  }
  function cancel() {
    release()
    onCancel?.()
  }
  return (
    <section className="ui-capture-inline" aria-label="Запись медиа"
      onTouchStart={e => { swipe.current = e.touches[0].clientX }}
      onTouchEnd={e => {
        if (swipe.current !== null && swipe.current - e.changedTouches[0].clientX > 90) cancel()
        swipe.current = null
      }}>
      <header className="ui-capture-heading">
        {kind === 'audio' ? <Mic /> : kind === 'video' ? <Video /> : kind === 'screen' ? <Monitor /> : <Camera />}
        <strong>{{ audio: 'Диктовка', video: 'Видеокружок', photo: 'Фото', screen: 'Запись экрана' }[kind]}</strong>
        <Button size="icon-sm" variant="ghost" aria-label="Отменить запись" onClick={cancel}><X /></Button>
      </header>
      <div className={'ui-capture-frame ' + (kind === 'video' ? 'ui-capture-round' : '')}
        hidden={kind === 'audio' || !['ready', 'recording', 'paused'].includes(status)}
        style={{ '--capture-progress': (seconds / Math.max(1, maxSeconds) * 100) + '%' } as React.CSSProperties}>
      <video ref={video} className={'ui-capture-camera ui-capture-' + kind}
        hidden={kind === 'audio' || !['ready', 'recording', 'paused'].includes(status)}
        muted autoPlay playsInline aria-label="Предпросмотр камеры" />
      </div>
      {status === 'request' && <span role="status">Запрос доступа…</span>}
      {status === 'error' && <p role="alert">{failure}</p>}
      {((status === 'idle' && kind === 'screen') || status === 'error') &&
        <Button onClick={open}>Подключить</Button>}
      {kind === 'audio' && ['recording','paused'].includes(status) &&
        <AudioWaveform className="ui-capture-wave" level={level} state={status === 'paused' ? 'paused' : 'recording'} />}
      {status === 'ready' && <Button onClick={start}>{kind === 'photo' ? <><Circle /> Снять фото</> : 'Начать запись'}</Button>}
      {['recording','paused'].includes(status) && <div className="ui-capture-controls">
        <span role="timer">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
        <Button variant="neutral" size="icon-sm" aria-label={status === 'paused' ? 'Продолжить' : 'Пауза'} onClick={() => {
          if (status === 'paused') { rec.current?.resume(); set('recording') }
          else { rec.current?.pause(); set('paused') }
        }}>{status === 'paused' ? <Play /> : <Pause />}</Button>
        <Button size="icon-sm" aria-label="Остановить" onClick={() => rec.current?.stop()}><Square /></Button>
      </div>}
    </section>
  )
}
