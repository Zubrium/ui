import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MediaCapture } from '../components/Files'

const originalDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices')
function devices(getUserMedia: () => Promise<MediaStream>) {
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia, enumerateDevices: async () => [] },
  })
}
function stream() {
  const track = { stop: vi.fn(), onended: null }
  return {
    track,
    media: {
      getTracks: () => [track],
      getVideoTracks: () => [],
      getAudioTracks: () => [track],
    } as unknown as MediaStream,
  }
}
afterEach(() => {
  if (originalDevices) Object.defineProperty(navigator, 'mediaDevices', originalDevices)
  else Reflect.deleteProperty(navigator, 'mediaDevices')
  vi.unstubAllGlobals()
})

describe('MediaCapture', () => {
  it('explains denied device access', async () => {
    const request = vi.fn(async () => { throw new DOMException('Denied', 'NotAllowedError') })
    devices(request)
    vi.stubGlobal('MediaRecorder', class {})
    render(<MediaCapture initialKind="audio" showFilePicker={false} onFile={vi.fn()} />)
    expect(request).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Подключить' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Доступ к устройству запрещён')
  })

  it('releases a stream granted after closing the dialog', async () => {
    const { media, track } = stream()
    let grant: (s: MediaStream) => void = () => {}
    devices(() => new Promise((resolve) => { grant = resolve }))
    vi.stubGlobal('MediaRecorder', class {})
    const { unmount } = render(<MediaCapture initialKind="audio" showFilePicker={false} onFile={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Подключить' }))
    unmount()
    await act(async () => grant(media))
    expect(track.stop).toHaveBeenCalledOnce()
  })

  it('pauses, resumes and previews a recording before adding it', async () => {
    const { media, track } = stream()
    devices(async () => media)
    class Recorder {
      state = 'inactive'
      mimeType = 'audio/webm'
      ondataavailable?: (event: { data: Blob }) => void
      onstop?: () => void
      start() { this.state = 'recording' }
      pause() { this.state = 'paused' }
      resume() { this.state = 'recording' }
      stop() {
        this.state = 'inactive'
        this.ondataavailable?.({ data: new Blob(['sound'], { type: this.mimeType }) })
        this.onstop?.()
      }
    }
    vi.stubGlobal('MediaRecorder', Recorder)
    vi.stubGlobal('URL', Object.assign(class extends URL {}, {
      createObjectURL: () => 'blob:http://localhost/audio',
      revokeObjectURL: vi.fn(),
    }))
    const onFile = vi.fn()
    render(<MediaCapture initialKind="audio" showFilePicker={false} onFile={onFile} />)
    fireEvent.click(screen.getByRole('button', { name: 'Подключить' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Начать запись' }))
    fireEvent.click(screen.getByRole('button', { name: 'Пауза' }))
    fireEvent.click(screen.getByRole('button', { name: 'Продолжить' }))
    fireEvent.click(screen.getByRole('button', { name: 'Остановить' }))
    expect(onFile).not.toHaveBeenCalled()
    fireEvent.click(await screen.findByRole('button', { name: 'Добавить' }))
    expect(onFile).toHaveBeenCalledWith(expect.objectContaining({ name: 'capture.webm', type: 'audio/webm' }))
    await waitFor(() => expect(track.stop).toHaveBeenCalled())
  })
})
