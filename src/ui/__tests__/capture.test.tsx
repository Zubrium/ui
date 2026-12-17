import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MediaCapture } from '../components/Files/capture'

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
    render(<MediaCapture initialKind="audio" onFile={vi.fn()} />)
    await waitFor(() => expect(request).toHaveBeenCalled())
    expect(await screen.findByRole('alert')).toHaveTextContent('Доступ к устройству запрещён')
  })

  it('releases a stream granted after closing the dialog', async () => {
    const { media, track } = stream()
    let grant: (s: MediaStream) => void = () => {}
    const request = vi.fn(() => new Promise<MediaStream>((resolve) => { grant = resolve }))
    devices(request)
    vi.stubGlobal('MediaRecorder', class {})
    const { unmount } = render(<MediaCapture initialKind="audio" onFile={vi.fn()} />)
    await waitFor(() => expect(request).toHaveBeenCalled())
    unmount()
    await act(async () => grant(media))
    expect(track.stop).toHaveBeenCalledOnce()
  })

  it('pauses, resumes and adds a recording immediately', async () => {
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
    const onFile = vi.fn()
    render(<MediaCapture initialKind="audio" onFile={onFile} />)
    await screen.findByRole('button', { name: 'Остановить' })
    fireEvent.click(screen.getByRole('button', { name: 'Пауза' }))
    fireEvent.click(screen.getByRole('button', { name: 'Продолжить' }))
    fireEvent.click(screen.getByRole('button', { name: 'Остановить' }))
    expect(onFile).toHaveBeenCalledWith(expect.objectContaining({ name: 'capture.webm', type: 'audio/webm' }))
    await waitFor(() => expect(track.stop).toHaveBeenCalled())
  })
})
