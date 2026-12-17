import { Checkbox } from '../../primitives/forms/checkbox'
import { Camera, Mic, Monitor, Video } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../primitives/actions/button'
import { FilePicker, FilePreview } from './files'
export type CaptureKind = 'photo' | 'audio' | 'video' | 'screen'
export function MediaCapture({
  onFile,
  maxSeconds = 120,
  showFilePicker = true,
  initialKind,
}: {
  onFile: (f: File) => void
  maxSeconds?: number
  showFilePicker?: boolean
  initialKind?: CaptureKind
}) {
  const [kind, choose] = useState<CaptureKind>(initialKind ?? 'photo'),
    [status, set] = useState('idle'),
    [result, save] = useState<File>()
  const [failure, setFailure] = useState('')
  const [delay, wait] = useState(0),
    [remaining, count] = useState(0),
    [actual, describe] = useState('')
  const [audio, mic] = useState(false),
    [height, quality] = useState(720),
    [seconds, time] = useState(0)
  const [devices, list] = useState<MediaDeviceInfo[]>([]),
    [device, pick] = useState('')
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
    save(undefined)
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
      const options = device ? { deviceId: { exact: device } } : {}
      const tracks = await (kind === 'screen'
        ? navigator.mediaDevices.getDisplayMedia({ video: true, audio })
        : navigator.mediaDevices.getUserMedia({
            video: kind === 'audio' ? false : { ...options, height: { ideal: height } },
            audio: kind === 'audio' ? options : kind === 'video' && audio,
          }))
      if (token !== version.current) {
        tracks.getTracks().forEach((t) => t.stop())
        return
      }
      stream.current = tracks
      const settings = tracks.getVideoTracks()[0]?.getSettings()
      describe(
        [
          settings?.width && settings.width + ' × ' + settings.height,
          tracks.getAudioTracks().length ? 'Со звуком' : 'Без звука',
        ]
          .filter(Boolean)
          .join(' · '),
      )
      if (video.current) video.current.srcObject = tracks
      void navigator.mediaDevices
        .enumerateDevices()
        .then(list)
        .catch(() => {})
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
  async function countdown() {
    const current = version.current
    for (let n = delay; n > 0; n--) {
      set('countdown')
      count(n)
      await new Promise((r) => setTimeout(r, 1000))
      if (current !== version.current) return
    }
    start()
  }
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
      save(new File([blob], 'capture.' + subtype, { type: blob.type }))
      set('done')
    }
    try {
      if (kind === 'photo') {
        const el = video.current!,
          canvas = document.createElement('canvas')
        canvas.width = el.videoWidth
        canvas.height = el.videoHeight
        canvas.getContext('2d')!.drawImage(el, 0, 0)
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
  return (
    <div className="ui-module ui-workbench ui-record">
      <header className="ui-tools">
        {kind === 'audio' ? (
          <Mic />
        ) : kind === 'video' ? (
          <Video />
        ) : kind === 'screen' ? (
          <Monitor />
        ) : (
          <Camera />
        )}
        <strong>Съёмка и запись</strong>
        {status === 'recording' && <span className="ui-recording">Идёт запись</span>}
      </header>
      <fieldset className="ui-settings" disabled={status !== 'idle' && status !== 'error'}>
        {!initialKind && <label>
          Режим
          <select
            aria-label="Режим"
            value={kind}
            onChange={(e) => {
              pick('')
              choose(e.target.value as CaptureKind)
            }}
          >
            <option value="photo">Фото</option>
            <option value="audio">Микрофон</option>
            <option value="video">Видео</option>
            <option value="screen">Экран</option>
          </select>
        </label>}
        {kind !== 'screen' && (
          <label>
            Устройство
            <select aria-label="Устройство" onChange={(e) => pick(e.target.value)} value={device}>
              <option value="">По умолчанию</option>
              {devices
                .filter((d) => d.kind === (kind === 'audio' ? 'audioinput' : 'videoinput'))
                .map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label}
                  </option>
                ))}
            </select>
          </label>
        )}
        {kind !== 'audio' && kind !== 'screen' && (
          <label>
            Качество
            <select aria-label="Качество" value={height} onChange={(e) => quality(+e.target.value)}>
              {[480, 720, 1080].map((h) => (
                <option key={h} value={h}>
                  {h}p
                </option>
              ))}
            </select>
          </label>
        )}
        {(kind === 'video' || kind === 'screen') && (
          <label>
            <Checkbox checked={audio} onCheckedChange={mic} />
            Со звуком
          </label>
        )}
        <label>
          Таймер
          <select aria-label="Таймер" value={delay} onChange={(e) => wait(+e.target.value)}>
            {[0, 3, 5, 10].map((v) => (
              <option key={v} value={v}>
                {v ? v + ' с' : 'Без таймера'}
              </option>
            ))}
          </select>
        </label>
        <Button onClick={open}>Подключить</Button>
      </fieldset>
      <video
        aria-label="Предпросмотр"
        hidden={kind === 'audio' || !['ready', 'countdown', 'recording', 'paused'].includes(status)}
        ref={video}
        muted
        autoPlay
        playsInline
      />
      {status === 'request' && <span role="status">Запрос доступа…</span>}
      {status === 'error' && <p role="alert">{failure}</p>}
      {status === 'countdown' && <span role="status">{remaining}</span>}
      {status === 'ready' && <span>{actual}</span>}
      {status === 'ready' && (
        <Button onClick={countdown}>{kind === 'photo' ? 'Снять' : 'Начать запись'}</Button>
      )}
      {['recording', 'paused'].includes(status) && (
        <>
          <span>
            {seconds} / {maxSeconds} с
          </span>
          <Button
            onClick={() => {
              if (status === 'paused') {
                rec.current?.resume()
                set('recording')
              } else {
                rec.current?.pause()
                set('paused')
              }
            }}
          >
            {status === 'paused' ? 'Продолжить' : 'Пауза'}
          </Button>
          <Button onClick={() => rec.current?.stop()}>Остановить</Button>
        </>
      )}
      {result && (
        <>
          <FilePreview file={result} />
          <Button
            onClick={() => {
              onFile(result)
              reset()
            }}
          >
            Добавить
          </Button>
        </>
      )}
      {status !== 'idle' && (
        <Button variant="neutral" onClick={reset}>
          {result ? 'Переснять' : 'Отмена'}
        </Button>
      )}
      {showFilePicker && (
        <FilePicker
          label="Выбрать файл"
          multiple={false}
          onFiles={(files) => {
            if (files[0]) {
              reset()
              onFile(files[0])
            }
          }}
        />
      )}
    </div>
  )
}
